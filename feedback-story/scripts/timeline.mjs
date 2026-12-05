// Builds the shared clock for one version of the film.
//
//   node feedback-story/scripts/timeline.mjs A|B|C
//
// A has no voiceover: its beats come from the on-screen lines below.
// B and C read public/vo/<version>/manifest.json, so every section stretches
// to the narration it carries. Every start lands on the 120 BPM grid
// (eighth note = 0.25 s), and the same cue table feeds the picture
// (src/generated/timeline.<V>.json) and the score (audio/score.<V>.json).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const version = process.argv[2];
if (!["A", "B", "C"].includes(version)) throw new Error("usage: timeline.mjs A|B|C");
const BPM = 120;
const BEAT = 60 / BPM;
const STEP = BEAT / 2; // eighth-note grid for line starts
const snap = (t) => Math.ceil(t / STEP - 1e-6) * STEP;
const round = (t) => Number(t.toFixed(3));

// Each section: what is said (B/C) or shown (A), and the cues it owns.
// `lead` is silence before the first line, `tail` the hold after the last,
// both in seconds. Picture beats that need time of their own are `hold`s.
// `anchor` names a cue placed on the line's last caption chunk (the word the
// music hits), and shifts the line so that word lands on the grid.
const SECTIONS = [
  { id: "hook", lead: 0.25, tail: 0, items: [
    { vo: "h1", text: "我的软件，真的有人在用。", textSec: 2.75, cue: "hook" },
    { vo: "h2", text: "然后，我打开了 GitHub……", textSec: 1.75, cue: "github" },
    { hold: 0.75, only: "A" },
  ] },
  { id: "stars", lead: 0.125, tail: 0, items: [
    { hold: 0.75, cue: "starFour", at: "start" },
    { vo: "h3", text: "Star 数量：4。", textSec: 1.5, anchor: "saidFour" },
    { vo: "h4", text: "其中一颗，是我自己点的。", textSec: 2.25, cue: "selfStar" },
    { vo: "h5", text: "……行吧。", textSec: 1.25, cue: "shrug" },
  ] },
  { id: "feedback", lead: 0.125, tail: 0, items: [
    { vo: "f1", text: "直到前几天——", textSec: 1.25, cue: "notify" },
    { hold: 0.25, cue: "issueOpen", at: "start" },
    { vo: "f2", text: "有人在 App 里给我提了建议！", textSec: 2.5, cue: "issueRead" },
    { vo: "c1", text: "反馈功能，两周前才上线。", textSec: 2.0 },
    { vo: "c1b", text: "真的有人在用，我可太开心了！", textSec: 2.25, cue: "happy" },
  ] },
  { id: "challenge", lead: 0.125, tail: 0.125, items: [
    { vo: "c2", text: "刚好这几天有空——开干！", textSec: 2.0, cue: "challenge", anchor: "go" },
  ] },
  { id: "sprint13", lead: 0.0, tail: 0.25, items: [
    { vo: "m1", text: "凌晨一点收到，当晚就合并。", textSec: 2.5, cue: "sprint" },
    { vo: "m2", text: "v0.13，发布！", textSec: 1.25, anchor: "release13" },
  ] },
  { id: "demo", lead: 0.125, tail: 0.125, items: [
    { hold: 1.0, cue: "demoIn", at: "start" },
    { vo: "d1", text: "翻译字幕随便拖，识别框纹丝不动。", textSec: 3.25, cue: "grab" },
    { vo: "d2", text: "双击，一键复位。", textSec: 1.75, cue: "dblclick" },
  ] },
  { id: "twist", lead: 0.125, tail: 0.125, items: [
    { vo: "t1", text: "本来想收工了……", textSec: 1.5, cue: "rest" },
    { vo: "t2", text: "并没有。", textSec: 1.0, cue: "nope" },
    { vo: "t3", text: "越改越上头，第三天，v0.14 也来了！", textSec: 2.5, cue: "sprint2", anchor: "release14" },
  ] },
  { id: "island", lead: 0.125, tail: 0, items: [
    { vo: "i1", text: "我最喜欢的新功能：翻译岛。", textSec: 2.0, cue: "islandName" },
    { vo: "i2", text: "加载、等待、换语言、退出，全在这颗小药丸里。", textSec: 5.0, cue: "islandTour" },
    { hold: 1.0 }, // time for the language switch and the exit click
    { hold: 1.5, cue: "farewell", at: "start" },
  ] },
  { id: "tally", lead: 0.125, tail: 0, items: [
    { vo: "r1", text: "回头一看：3 天，2 个版本，31 个 PR。", textSec: 2.75, cue: "tally" },
    { vo: "r1b", text: "能挑战全网最忙的独立开发者了吧？", textSec: 2.5, cue: "brag" },
    { vo: "r2", text: "然而，Star：还是 4。", textSec: 2.0, anchor: "stillFour" },
    { vo: "r3", text: "没关系。", textSec: 1.0, cue: "fine" },
  ] },
  { id: "thanks", lead: 0.375, tail: 0.125, items: [
    { vo: "e1", text: "如果你就是那位提建议的用户：谢谢你。", textSec: 2.5, cue: "thanks" },
    { vo: "e2", text: "你的一句话，真的让妙影变好了。", textSec: 2.5, cue: "better" },
    { vo: "e3", text: "下一个功能，你来提。", textSec: 1.75, cue: "next" },
  ] },
  { id: "end", lead: 0.0, tail: 0.0, items: [
    { hold: 1.0, cue: "brand", at: "start" },
    { hold: 3.0, cue: "channels", at: "start" },
  ] },
];

// C waits for the personal voice; until then it borrows B's narration so the
// project builds, and says so in the timeline.
const voFolder = (v) => path.join(ROOT, "public", "vo", v, "manifest.json");
const voVersion = version === "C" && !fs.existsSync(voFolder("C")) ? "B" : version;
const manifest = version === "A" ? null : JSON.parse(fs.readFileSync(voFolder(voVersion), "utf8"));
const script = JSON.parse(fs.readFileSync(path.join(ROOT, "vo", "script.json"), "utf8"));
const scriptLine = Object.fromEntries(script.lines.map((l) => [l.id, l]));

// Loudness envelope of a narration WAV (16-bit PCM) at 30 per second, 0–1:
// the cat's mouth opens with its own voice.
const ENV_RATE = 30;
function envelope(file) {
  const buf = fs.readFileSync(file);
  let o = 12;
  let rate = 48000;
  let channels = 1;
  while (o < buf.length) {
    const id = buf.toString("ascii", o, o + 4);
    const size = buf.readUInt32LE(o + 4);
    if (id === "fmt ") { channels = buf.readUInt16LE(o + 10); rate = buf.readUInt32LE(o + 12); }
    if (id === "data") {
      const n = Math.floor(size / 2 / channels);
      const hop = Math.round(rate / ENV_RATE);
      const out = [];
      for (let i = 0; i < n; i += hop) {
        let sum = 0;
        const end = Math.min(n, i + hop);
        for (let k = i; k < end; k++) { const v = buf.readInt16LE(o + 8 + k * 2 * channels) / 32768; sum += v * v; }
        out.push(Math.sqrt(sum / Math.max(1, end - i)));
      }
      const peak = Math.max(...out) || 1;
      return out.map((v) => Number(Math.min(1, v / peak).toFixed(2)));
    }
    o += 8 + size + (size % 2);
  }
  return [];
}

let t = 0;
const sections = [];
const lines = [];
const cues = {};
const addCue = (name, at) => {
  if (cues[name] !== undefined) throw new Error(`cue ${name} twice`);
  cues[name] = round(at);
};

for (const section of SECTIONS) {
  const start = t;
  t = snap(t + section.lead);
  for (const item of section.items) {
    if (item.only && item.only !== version) continue;
    if (item.hold !== undefined) {
      const at = snap(t);
      if (item.cue) addCue(item.cue, at);
      t = at + item.hold;
      continue;
    }
    if (version === "A") {
      const at = snap(t);
      if (item.cue) addCue(item.cue, at);
      if (item.anchor) addCue(item.anchor, snap(at + item.textSec * 0.6));
      lines.push({ id: item.vo, role: "screen", text: item.text, start: round(at), end: round(at + item.textSec), captions: [] });
      t = at + item.textSec;
      continue;
    }
    const entry = manifest.lines[item.vo];
    if (!entry) throw new Error(`no narration for ${item.vo} in ${voVersion}`);
    let at = snap(t);
    if (item.anchor) {
      // Land the last caption chunk (the word the music hits) on the grid.
      const word = entry.captions.at(-1).start;
      at = snap(t + word) - word;
      addCue(item.anchor, at + word);
    }
    if (item.cue) addCue(item.cue, at);
    lines.push({
      id: item.vo, role: entry.role, text: scriptLine[item.vo].caption ?? entry.text,
      file: `vo/${voVersion}/${entry.file}`, start: round(at), end: round(at + entry.seconds),
      captions: entry.captions.map((c) => ({ ...c, start: round(at + c.start), end: round(at + c.end) })),
      ...(entry.role === "B" ? { env: envelope(path.join(ROOT, "public", "vo", voVersion, entry.file)) } : {}),
    });
    // A breath between lines, longer after a trailing-off or a question, so
    // one thought does not run into the next.
    const said = (scriptLine[item.vo].caption ?? entry.text).trim();
    t = at + entry.seconds + (/[…？?]$/.test(said) ? 0.55 : 0.4);
  }
  t = snap(t + section.tail);
  sections.push({ id: section.id, start: round(start), end: round(t) });
}
addCue("end", t);

// Montage ticks: one per merged PR between the feedback and the v0.14.0 prep,
// spread over the two sprints on eighth notes (see DATA_AND_EVIDENCE.md).
const prs = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "prs.json"), "utf8"));
const split = prs.findIndex((p) => p.number === 392) + 1; // v0.13.0 release prep
const ticks = (from, to, count) => {
  // Sixteenth notes when they fit; otherwise as fast as needed, so every PR appears.
  const span = to - from;
  const grid = Math.floor(span / count / (STEP / 2)) * (STEP / 2);
  const step = grid >= STEP / 2 ? grid : span / count;
  return Array.from({ length: count }, (_, i) => round(from + i * step));
};
const sprint13 = sections.find((s) => s.id === "sprint13");
const twist = sections.find((s) => s.id === "twist");
const prTicks = [
  ...ticks(cues.go, cues.release13 - STEP, split),
  ...ticks(cues.sprint2, cues.release14 - STEP, prs.length - split),
];

const out = {
  version, voice: voVersion, placeholder: voVersion !== version, bpm: BPM, seconds: round(t), sections, lines, cues,
  prTicks, prSplit: split, sprint13: [sprint13.start, sprint13.end], twist: [twist.start, twist.end],
};
const target = path.join(ROOT, "src", "generated", `timeline.${version}.json`);
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, JSON.stringify(out, null, 2) + "\n");
// Captions as SRT (what the film shows: chunks for narrated cuts, lines for A).
const srtTime = (x) => {
  const ms = Math.round(x * 1000);
  const p = (n, w = 2) => String(n).padStart(w, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};
const cuesForSrt = lines.flatMap((l) => (l.captions.length ? l.captions : [{ text: l.text, start: l.start, end: l.end }]));
fs.mkdirSync(path.join(ROOT, "out"), { recursive: true });
const srt = cuesForSrt.map((cue, i) => [i + 1, `${srtTime(cue.start)} --> ${srtTime(cue.end)}`, cue.text, ""].join("\n"));
fs.writeFileSync(path.join(ROOT, "out", `captions.${version}.srt`), "﻿" + srt.join("\n")); // BOM: Windows apps read UTF-8
console.log(`${version}: ${out.seconds} s, ${lines.length} lines, ${prTicks.length} PR ticks → ${path.relative(ROOT, target)}`);
