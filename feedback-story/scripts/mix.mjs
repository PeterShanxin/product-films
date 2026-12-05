// Mixes one version's soundtrack: the rendered score plus the narration lines
// at their timeline positions, the music ducked under speech, mastered to
// −14 LUFS / −1.5 dBTP (short-video platforms normalise to about −14).
//
//   node feedback-story/scripts/mix.mjs A|B|C
//
// Reads out/score.<V>.wav and public/vo/<voice>/*.wav; writes public/audio/mix.<V>.wav.
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const version = process.argv[2];
const FFMPEG = process.env.FFMPEG || "ffmpeg";
const tl = JSON.parse(fs.readFileSync(path.join(ROOT, "src", "generated", `timeline.${version}.json`), "utf8"));
const score = path.join(ROOT, "out", `score.${version}.wav`);
const target = path.join(ROOT, "public", "audio", `mix.${version}.wav`);
const premaster = path.join(ROOT, "out", `mix.${version}.premaster.wav`);
fs.mkdirSync(path.dirname(target), { recursive: true });

const voice = tl.lines.filter((l) => l.file);
const inputs = ["-i", score, ...voice.flatMap((l) => ["-i", path.join(ROOT, "public", l.file)])];
let graph;
if (!voice.length) {
  graph = `[0:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${tl.seconds},afade=t=out:st=${(tl.seconds - 1.2).toFixed(2)}:d=1.2[out]`;
} else {
  const placed = voice.map((l, i) => `[${i + 1}:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay=${Math.round(l.start * 1000)}:all=1,volume=1.0[v${i}]`);
  graph = [
    ...placed,
    `${voice.map((_, i) => `[v${i}]`).join("")}amix=inputs=${voice.length}:normalize=0:duration=longest,apad[vo]`,
    "[vo]asplit=2[voMix][voKey]",
    // Short-video balance: the music stays present (−2 dB) and ducks ~6 dB under speech, back in 0.3 s.
    `[0:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=-2dB[music]`,
    "[music][voKey]sidechaincompress=threshold=0.02:ratio=4:attack=20:release=300:makeup=1[ducked]",
    `[ducked][voMix]amix=inputs=2:normalize=0:duration=first,atrim=0:${tl.seconds},afade=t=out:st=${(tl.seconds - 1.2).toFixed(2)}:d=1.2[out]`,
  ].join(";");
}
execFileSync(FFMPEG, ["-v", "error", "-y", ...inputs, "-filter_complex", graph, "-map", "[out]", "-c:a", "pcm_s24le", premaster]);

// One static gain to −14 LUFS and a peak limiter (−2 dBFS), so the dead stops
// stay silent; loudnorm's dynamic mode would lift them.
const loud = (file) => {
  const log = spawnSync(FFMPEG, ["-hide_banner", "-nostats", "-i", file, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr;
  return {
    i: Number(log.match(/I:\s+(-?[\d.]+) LUFS/g).at(-1).match(/-?[\d.]+/)[0]),
    tp: Number(log.match(/Peak:\s+(-?[\d.]+) dBFS/g).at(-1).match(/-?[\d.]+/)[0]),
  };
};
let gain = -14 - loud(premaster).i;
// The 50 ms fade-in: the film opens on a hit at sample 0, which the AAC encoder
// otherwise overshoots by about 5 dB in its first frame.
for (let pass = 0; pass < 3; pass++) {
  execFileSync(FFMPEG, ["-v", "error", "-y", "-i", premaster, "-af", `volume=${gain.toFixed(2)}dB,alimiter=limit=0.79:attack=3:release=60:level=false,afade=t=in:d=0.05:curve=qsin`, "-ar", "48000", "-c:a", "pcm_s16le", target]);
  const after = loud(target).i;
  if (Math.abs(after + 14) < 0.3) break;
  gain += -14 - after; // the limiter costs a little loudness; correct and redo
}
const check = spawnSync(FFMPEG, ["-hide_banner", "-nostats", "-i", target, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const integrated = check.match(/I:\s+(-?[\d.]+) LUFS/g)?.at(-1);
const peak = check.match(/Peak:\s+(-?[\d.]+) dBFS/g)?.at(-1);
console.log(`mix.${version}.wav: ${voice.length} narration lines; ${integrated}; true peak ${peak}`);
