// Writes audio/score.<V>.json from src/generated/timeline.<V>.json.
//
//   node feedback-story/scripts/score.mjs A|B|C
//
// Short-video pop in F major at 120 BPM: a four-on-the-floor kick, clap and
// sixteenth hats, a saturated 808 bass, piano chords, and one hook the viewer
// can hum, played by a violin (doubled by a dry piano in the drops so it cuts
// through a phone speaker). The cue table is the clock: it stops dead on both
// "4" reveals, drops on 「开始！」, fakes an ending on 「收工」, slams back for
// the second sprint, and plays the whole hook over the Translation Island.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const version = process.argv[2];
const tl = JSON.parse(fs.readFileSync(path.join(ROOT, "src", "generated", `timeline.${version}.json`), "utf8"));
const c = tl.cues;
const B = (s) => Number((s * 2).toFixed(4)); // seconds → beats at 120 BPM
const r3 = (x) => Number(x.toFixed(3));

// ── The 808: a sine at F1 with a fast pitch drop, saturated so its harmonics
// (130–260 Hz) survive phone speakers. Built once with ffmpeg, kept beside the score.
const SUB = path.join(ROOT, "audio", "sounds", "sub808.wav");
if (!fs.existsSync(SUB)) {
  fs.mkdirSync(path.dirname(SUB), { recursive: true });
  const f = 43.6535; // F1, MIDI 29
  const phase = `(${f}*t+${f}*0.9*(1-exp(-30*t))/30)`;
  const expr = `(tanh(2.4*sin(2*PI*${phase}))/tanh(2.4)+0.25*sin(4*PI*${phase}))*0.8*exp(-0.9*t)*(1-exp(-t*600))`;
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", `aevalsrc=${expr}:s=48000:d=2.6`, "-af", "afade=t=out:st=2.3:d=0.3", "-c:a", "pcm_s16le", SUB]);
}

// Chords: piano voicing (around middle C) and the 808 root.
const CH = {
  F: { p: [57, 60, 65, 69], r: 29 }, Dm: { p: [57, 62, 65, 69], r: 38 }, Bb: { p: [58, 62, 65, 70], r: 34 },
  C: { p: [55, 60, 64, 67], r: 36 }, Gm: { p: [55, 58, 62, 67], r: 31 }, Am: { p: [57, 60, 64, 69], r: 33 },
  Csus: { p: [55, 60, 65, 67], r: 36 },
};

const piano = []; // pedalled chords: [beat, [midi], len, vel]
const stabs = []; // dry piano: [beat, midi, len, vel]
const sub = [];
const violin = [];
const cello = [];
const drums = { kick: [], clap: [], snare: [], hat: [], openhat: [], tamb: [], rim: [], crash: [], boom: [] };
const swells = [];
const chimes = [];
const hit = (group, b, v) => drums[group].push([r3(b), v]);
const chime = (b, midi, v = 0.45) => chimes.push([r3(b), midi, 2, v]);

/** Chords over [from, to), one per `every` beats. "pad" rings; "stab" bounces (1, the and of 2, 4). */
function harmony(from, to, prog, every, { vel = 0.4, style = "pad", bass = "pop" } = {}) {
  let i = 0;
  for (let b = from; b < to - 0.01; b += every, i++) {
    const ch = CH[prog[i % prog.length]];
    const len = Math.min(every, to - b);
    if (style === "pad") piano.push([r3(b), ch.p, len + 0.5, vel]);
    else
      for (const [o, l, v] of [[0, 0.45, 1], [1.5, 0.4, 0.8], [3, 0.45, 0.9]])
        if (o < len - 0.01) ch.p.forEach((m) => stabs.push([r3(b + o), m, l, vel * v]));
    // 808 under it: a long root, or (pop) root on 1, a push on the and of 2, an octave on 3+, a pickup.
    if (bass === "long") sub.push([r3(b), ch.r, len, 0.85]);
    else if (bass === "pop")
      for (const [o, l, v, up] of [[0, 1.4, 0.9, 0], [1.5, 0.9, 0.7, 0], [2.5, 0.9, 0.8, 12], [3.5, 0.45, 0.6, 0]])
        if (o < len - 0.26) sub.push([r3(b + o), ch.r + up > 45 ? ch.r : ch.r + up, Math.min(l, len - o), v]);
  }
}

/** Drums over [from, to); stops half a beat before `to` so the next landing has air. */
function drumsFor(from, to, kind, level = 1) {
  const stop = to - 0.5;
  for (let bar = from; bar < stop - 0.01; bar += 4)
    for (let s = 0; s < 4; s += 0.25) {
      const b = bar + s;
      if (b >= stop - 0.01) break;
      const on = (...xs) => xs.some((x) => Math.abs(s - x) < 1e-6);
      if (kind === "drop") {
        if (on(0, 1, 2, 3)) hit("kick", b, 0.95 * level);
        if (on(1, 3)) { hit("clap", b, 0.8 * level); hit("snare", b, 0.35 * level); hit("tamb", b, 0.4 * level); }
        if (on(0.5, 1.5, 2.5, 3.5)) hit("openhat", b, 0.32 * level);
        else hit("hat", b, (s % 1 === 0 ? 0.45 : 0.28) * level);
      } else if (kind === "verse") {
        if (on(0, 2.5)) hit("kick", b, 0.85 * level);
        if (on(1, 3)) hit("clap", b, 0.62 * level);
        if (s % 0.5 === 0) hit("hat", b, (s % 1 === 0 ? 0.42 : 0.26) * level);
      } else if (kind === "bounce") {
        if (on(0, 1.5, 2)) hit("kick", b, 0.85 * level);
        if (on(1, 3)) { hit("clap", b, 0.7 * level); hit("tamb", b, 0.3 * level); }
        hit("hat", b, (s % 1 === 0 ? 0.4 : s % 0.5 === 0 ? 0.3 : 0.18) * level);
      } else if (kind === "half") {
        if (on(0)) hit("kick", b, 0.7 * level);
        if (on(2)) hit("rim", b, 0.5 * level);
        if (s % 1 === 0.5) hit("hat", b, 0.2 * level);
      }
    }
}

/** Build into `at`: snare from eighths to sixteenths, rising, plus a cymbal swell peaking on `at`. */
function build(from, at, level = 1) {
  for (let b = Math.ceil(from * 2) / 2; b < at - 0.5 - 0.01; b += b < at - 2.5 ? 0.5 : 0.25) {
    const u = (b - from) / (at - from);
    hit("snare", b, (0.2 + 0.55 * u * u) * level);
    if (b % 1 === 0) hit("kick", b, (0.45 + 0.4 * u) * level);
  }
  swells.push([r3(at), "swell-2s", 0.6 * level]);
}
/** Landing on `at`: crash, kick and the big drum together. */
const land = (at, big = 1) => { hit("crash", at, 0.6 * big); hit("kick", at, 1); hit("boom", at, 0.55 * big); };

// The hook: four bars over F – Dm – Bb – C, in [offset, midi, length].
const HOOK = [
  [[0, 72, 0.5], [0.5, 77, 0.5], [1, 81, 0.75], [1.75, 79, 0.25], [2, 77, 0.5], [2.5, 81, 1.5]],
  [[0.5, 81, 0.5], [1, 84, 0.5], [1.5, 81, 0.5], [2, 79, 0.5], [2.5, 77, 1.5]],
  [[0, 72, 0.5], [0.5, 77, 0.5], [1, 81, 0.75], [1.75, 79, 0.25], [2, 77, 0.5], [2.5, 86, 1.5]],
  [[0.5, 84, 0.5], [1, 82, 0.5], [1.5, 81, 0.5], [2, 79, 2]],
];
const HOME = [[0.5, 84, 0.5], [1, 82, 0.5], [1.5, 81, 0.5], [2, 79, 0.5], [2.5, 76, 0.5], [3, 77, 1]]; // a last bar that comes home to F
/** Plays hook bars starting at `at`, cut at `until`. `double` adds the dry piano an octave up. */
function hook(at, bars, until, { vel = 0.5, double = 0 } = {}) {
  bars.forEach((bar, i) => {
    for (const [o, m, len] of bar) {
      const b = at + i * 4 + o;
      if (b >= until - 0.01) continue;
      violin.push([r3(b), "violin", m, Math.min(len, until - b), vel]);
      if (double) stabs.push([r3(b), m + 12, Math.min(len, 0.4), double]);
    }
  });
}

// ── Hook (0 → GitHub): the hook from frame 0, on a light bounce ──────────────
const g = B(c.github);
const four = B(c.starFour);
land(0, 0.5);
harmony(0, g, ["F", "Dm"], 4, { vel: 0.36 });
drumsFor(0, g + 0.5, "bounce", 0.8);
hook(0, [HOOK[0], HOOK[1]], g, { vel: 0.42, double: 0.18 });
// GitHub opens: a suspended chord holds, the snare climbs, everything cuts dead on the "4".
piano.push([r3(g), CH.Csus.p, four - g, 0.32]);
sub.push([r3(g), 36, four - g - 0.25, 0.6]);
build(g, four, 0.8);
chime(four, 84, 0.6); // 叮 — then nothing

// ── Stars: silence, then a clock-like rim under the cat; a "womp womp" on the shrug ──
const said = B(c.saidFour);
const shrug = B(c.shrug);
for (let b = Math.ceil(four) + 2; b < shrug - 0.5; b += 1) hit("rim", b, b % 2 ? 0.22 : 0.3);
chime(said, 79, 0.22);
cello.push([r3(shrug), "cello", 56, 0.5, 0.55], [r3(shrug + 0.5), "cello", 55, 1.5, 0.5]);
stabs.push([r3(shrug), 44, 0.5, 0.4], [r3(shrug + 0.5), 43, 1.4, 0.36]);

// ── Feedback: the message tone, then the verse groove comes in ───────────────
const notify = B(c.notify);
const challenge = B(c.challenge);
const go = B(c.go);
chime(notify, 81, 0.5);
chime(notify + 0.5, 86, 0.45);
const verse = B(c.issueOpen);
harmony(verse, challenge, ["Bb", "F", "Gm", "C"], 4, { vel: 0.34, bass: "long" });
drumsFor(verse, challenge + 0.5, "verse", 0.75);
chime(B(c.happy), 88, 0.3);
chime(B(c.happy) + 0.25, 91, 0.26);

// ── Challenge: build into 「开始！」 ─────────────────────────────────────────
const bStart = Math.ceil(challenge);
piano.push([r3(challenge), CH.Csus.p, go - challenge, 0.34]);
for (let b = bStart; b < go - 0.5 - 0.01; b += 1) sub.push([r3(b), 36, 0.5, 0.5 + 0.3 * ((b - bStart) / (go - bStart))]);
build(bStart, go, 1);

// ── Drop 1: sprint to v0.13 ─────────────────────────────────────────────────
const rel13 = B(c.release13);
land(go);
harmony(go, rel13, ["F", "Dm", "Bb", "C"], 4, { vel: 0.4, style: "stab" });
drumsFor(go, rel13, "drop");
hook(go, [HOOK[0], HOOK[1], HOME], rel13, { vel: 0.55, double: 0.26 });
land(rel13, 0.8);
[72, 76, 79, 84].forEach((m, i) => chime(rel13 + i * 0.25, m, 0.36 + i * 0.04));

// ── Demo: the groove keeps going, lighter; then a fake ending on 「收工」 ───────
const rest = B(c.rest);
const sprint2 = B(c.sprint2);
harmony(rel13, rest, ["F", "Am", "Bb", "C"], 4, { vel: 0.36 });
drumsFor(rel13 + 1, rest, "bounce", 0.8);
hook(rel13 + 4, [HOOK[2], HOOK[3]], rest, { vel: 0.36 });
// A cadence that rings like the end of the song.
piano.push([r3(rest), CH.F.p, sprint2 - rest - 0.4, 0.42]);
sub.push([r3(rest), 29, 2, 0.7]);
violin.push([r3(rest), "violin", 77, 3, 0.4]);
hit("crash", rest, 0.3);
chime(rest, 77, 0.32);

// ── Drop 2: slam back in for v0.14 ───────────────────────────────────────────
const rel14 = B(c.release14);
land(sprint2, 1.1);
CH.Dm.p.forEach((m) => stabs.push([r3(sprint2), m, 0.6, 0.45]));
sub.push([r3(sprint2), 38, 0.75, 0.9]);
const s2 = Math.ceil(sprint2); // back on the bar grid a third of a beat later
harmony(s2, rel14, ["Bb", "C"], 2, { vel: 0.42, style: "stab", bass: "long" });
drumsFor(s2, rel14, "drop", 1.05);
for (let b = rel14 - 1.5; b < rel14 - 0.5 - 0.01; b += 0.25) hit("snare", b, 0.5 + (b - rel14 + 1.5) * 0.3);
land(rel14);
[72, 76, 79, 84, 88].forEach((m, i) => chime(rel14 + i * 0.25, m, 0.36 + i * 0.04));

// ── Translation Island: the climax, the whole hook ───────────────────────────
const island = B(c.islandName);
const farewell = B(c.farewell);
harmony(rel14, island, ["F"], 4, { vel: 0.38, style: "stab" });
drumsFor(rel14 + 1, island, "bounce", 0.9);
land(island, 0.9);
hit("clap", island, 0.7); // a sharp front to the climax
harmony(island, farewell, ["F", "Dm", "Bb", "C"], 4, { vel: 0.42, style: "stab" });
drumsFor(island, farewell, "drop", 1.05);
hook(island, [HOOK[0], HOOK[1], HOOK[2], HOME], farewell, { vel: 0.6, double: 0.3 });
// The glint on 「翻译岛」 (Screen.tsx islandShine: the word's start on the 16th grid), over the Dm bar.
const i1 = tl.lines.find((l) => l.id === "i1");
const shine = B(Math.round((i1?.captions.at(-1)?.start ?? c.islandName + 2) * 8) / 8);
[81, 86, 89, 93].forEach((m, i) => chime(shine + i * 0.125, m, 0.22 + i * 0.03));
// Farewell: one chord that lets go.
piano.push([r3(farewell), CH.F.p, 3.5, 0.38]);
sub.push([r3(farewell), 29, 2, 0.6]);
hit("crash", farewell, 0.25);
hit("kick", farewell, 0.8);
chime(farewell, 79, 0.3);

// ── Tally: drive, then the second dead stop on 「仍然是四」 ─────────────────────
const tally = B(c.tally);
const still = B(c.stillFour);
const fine = B(c.fine);
const thanks = B(c.thanks);
// The look-back question winds the music up (snare climbing, a swell)… and the
// cat's 「然而」 cuts it off; only the 叮 on 「四」 answers.
const brag = B(c.brag);
const however = B(tl.lines.find((l) => l.id === "r2")?.start ?? c.stillFour - 1.5);
harmony(tally, brag, ["F", "C", "Dm", "Bb"], 2, { vel: 0.34, style: "stab", bass: "long" });
drumsFor(tally, brag + 0.5, "verse", 0.85);
piano.push([r3(brag), CH.Csus.p, however - brag - 0.1, 0.34]);
for (let b = Math.ceil(brag); b < however - 0.25 - 0.01; b += 0.5) sub.push([r3(b), 36, 0.4, 0.45 + 0.3 * ((b - brag) / (however - brag))]);
for (let b = Math.ceil(brag * 2) / 2; b < however - 0.25 - 0.01; b += b < however - 2 ? 0.5 : 0.25)
  hit("snare", b, 0.2 + 0.45 * ((b - brag) / (however - brag)) ** 2);
chime(still, 84, 0.9);
hit("boom", still, 0.35); // a felt "dun" under the 叮
piano.push([r3(fine), CH.F.p, thanks - fine + 0.5, 0.3]);

// ── Thanks: half-time, the hook slowed to a tune; brand: the tag ─────────────
const brand = B(c.brand);
const end = B(c.end);
harmony(thanks, brand, ["Bb", "F", "Gm", "C"], 4, { vel: 0.34, bass: "long" });
drumsFor(thanks, brand, "half", 0.9);
const slow = [[0, 72, 1], [1, 77, 1], [2, 81, 2], [4, 81, 1], [5, 84, 1], [6, 81, 1], [7, 79, 1], [8, 77, 4], [12, 79, 2]];
for (const [o, m, len] of slow) if (thanks + o < brand - 0.25) violin.push([r3(thanks + o), "violin", m, Math.min(len, brand - 0.25 - thanks - o), 0.38]);
cello.push([r3(thanks), "cello", 46, brand - thanks, 0.3]);
// Brand: the hook's last bar comes home, one final hit a bar later, and the
// F chord rings out under the channels until the picture ends (the mix fades the last second).
land(brand, 0.7);
harmony(brand, brand + 4, ["C"], 4, { vel: 0.36, style: "stab" });
hook(brand, [HOME], brand + 4, { vel: 0.5, double: 0.22 });
drumsFor(brand, brand + 4, "bounce", 0.7);
const fin = brand + 4;
land(fin, 0.6);
piano.push([r3(fin), CH.F.p, Math.max(3, end - fin + 1.5), 0.42]);
sub.push([r3(fin), 29, 3, 0.65]);
violin.push([r3(fin), "violin", 77, Math.max(2, end - fin), 0.42]);
cello.push([r3(fin), "cello", 41, Math.max(2, end - fin), 0.3]);
[84, 88, 91].forEach((m, i) => chime(B(c.channels + 0.15 + i * 0.125), m, 0.28));

const cueNames = ["starFour", "shrug", "notify", "go", "release13", "rest", "sprint2", "release14", "islandName", "farewell", "stillFour", "brand"];
if (fin > end - 1.5) throw new Error(`the final hit (${fin / 2} s) needs room before the end (${end / 2} s); lengthen the end hold`);
const score = {
  bpm: 120,
  seconds: tl.seconds + 1.5,
  cues: Object.fromEntries(cueNames.map((n) => [n, c[n]])),
  brief: {
    scale: "one indie developer's small app, told as a fast, funny short video with a real climax",
    motion: "cards that pop and stamp, a fast PR feed, two drops, a pill that morphs; cut to the beat",
    words: ["catchy", "punchy", "bright"],
    palette: {
      rhythm: { use: ["kick", "clap", "snare", "hat", "openhat", "tamb", "rim", "crash", "boom", "swell"], why: "short-video pop needs a tight four-on-the-floor and sixteenth hats; the user asked for 节奏紧凑" },
      harmony: { use: ["piano", "piano-dry", "sub808", "cello"], why: "pedalled chords in the verses, bouncing dry stabs in the drops, a saturated 808 for weight; one cello womp" },
      melody: { use: ["violin"], why: "one hook the viewer can hum (旋律吸睛), bowed and joined rather than plucked; the dry piano only doubles it" },
      accent: { use: ["chimes"], why: "the 叮 on each 4, the message tone and the release glissandi" },
    },
    avoid: "even plucked melodies (叮叮咚咚); an epic trailer sound; accents that fight the narration",
    sameAs: "the user named the genre (short-video pop BGM, tight and catchy) after hearing the hand-drum score; pop drums and piano are that genre's sound",
    defaultReason: "the user asked for the short-video pop sound itself, whose core is a kit, piano and bass",
  },
  bank: [{ group: "sub808", file: "sounds/sub808.wav", pitched: true, root: 29 }],
  // Balanced with --stems: kick and 808 underneath, the hook on top of the chords.
  voices: {
    sub808: { gain: 0.16, pan: 0, send: 0, attack: 0.002, release: 0.08 },
    violin: { gain: 1.0, attack: 0.04, release: 0.15, pan: -0.08, send: 0.3 },
    piano: { gain: 0.14, attack: 0.004, release: 0.4, pan: -0.06, send: 0.32 },
    "piano-dry": { gain: 0.15, attack: 0.002, release: 0.2, pan: 0.06, send: 0.18 },
    kick: { gain: 0.44, release: 0.08 },
    clap: { gain: 1.0, release: 0.08, pan: -0.05, send: 0.2 },
    hat: { gain: 0.58, release: 0.05, pan: -0.25, send: 0.05 },
    openhat: { gain: 0.31, release: 0.12, pan: 0.25, send: 0.08 },
    tamb: { gain: 0.38, release: 0.08, pan: 0.32, send: 0.1 },
    crash: { gain: 0.19, release: 0.25, pan: 0.15, send: 0.25 },
    boom: { gain: 0.27, release: 0.5, send: 0.12 },
    chimes: { gain: 0.16, attack: 0.002, release: 1, pan: 0.2, send: 0.42 },
    rim: { gain: 0.84, release: 0.06, pan: 0.12, send: 0.15 },
    swell: { gain: 0.28, release: 0.05, pan: 0.15, send: 0.25 },
  },
  parts: [
    { group: "sub808", notes: sub },
    { group: "piano-dry", release: 0.12, notes: stabs },
    { group: "chimes", notes: chimes },
    ...Object.entries(drums).filter(([, rows]) => rows.length).map(([group, notes]) => ({ group, notes })),
  ],
  piano,
  hits: { swell: swells },
  strings: [...cello, ...violin].sort((a, b) => a[0] - b[0]),
};
const target = path.join(ROOT, "audio", `score.${version}.json`);
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, JSON.stringify(score, null, 1) + "\n");
console.log(`score.${version}.json: ${score.seconds} s, hook ${violin.length} notes, ${Object.values(drums).flat().length} drum hits, ${sub.length} 808`);
