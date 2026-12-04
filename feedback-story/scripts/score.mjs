// Writes audio/score.<V>.json from src/generated/timeline.<V>.json.
//
//   node feedback-story/scripts/score.mjs A|B|C
//
// One through-composed piece in F major at 120 BPM. The picture's cue table
// is the score's clock: the music stops dead on both "4" reveals, comes back
// warm on the feedback, drives through the two sprints and rests at the thanks.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const version = process.argv[2];
const tl = JSON.parse(fs.readFileSync(path.join(ROOT, "src", "generated", `timeline.${version}.json`), "utf8"));
const c = tl.cues;
const B = (s) => Number((s * 2).toFixed(4)); // seconds → beats at 120 BPM
const voiced = version !== "A";

// Vibraphone voicings (F3–E6) and bowed cello roots.
const CH = {
  F: { v: [57, 60, 64, 67], r: 41 }, Dm: { v: [57, 60, 62, 65], r: 38 }, Bb: { v: [58, 62, 65, 69], r: 46 },
  C: { v: [58, 60, 65, 67], r: 36 }, Am: { v: [55, 60, 64, 69], r: 45 }, Gm: { v: [55, 58, 62, 65], r: 43 },
  CE: { v: [55, 60, 64, 67], r: 40 },
};

const vibes = [];
const vibesDry = []; // chords that must stop dead (short release, little reverb)
const cello = [];
const violin = [];
const cajon = [];
const conga = [];
const frame = [];
const clap = [];
const chimes = [];

/** Pedal-down chords over [from, to) beats, one per `every` beats, ringing into the next. */
function chords(from, to, progression, every, vel = 0.42, target = vibes, overhang = 0.75) {
  let i = 0;
  for (let b = from; b < to - 0.01; b += every, i++) {
    const ch = CH[progression[i % progression.length]];
    const len = Math.min(every + overhang, to - b + (target === vibesDry ? 0 : overhang));
    ch.v.forEach((m, k) => target.push([Number((b + k * 0.03).toFixed(3)), m, len, vel * (k === ch.v.length - 1 ? 1.05 : 0.92)]));
    cello.push([b, "cello", ch.r, Math.min(every, to - b), vel * 0.9]);
  }
}
/** Hand-drum groove over [from, to): "light", "drive" or "half". */
// It stops an eighth note before `to`, so the landing that follows has air (and a clean onset).
function groove(from, to, kind, level = 1) {
  for (let bar = from; bar < to - 0.01; bar += 4) {
    for (let s = 0; s < 4; s += 0.25) {
      const b = bar + s;
      if (b >= to - 0.5 - 0.01) break;
      const on = (x) => Math.abs(s - x) < 1e-6;
      if (kind === "drive") {
        if (on(0) || on(2) || on(2.75)) frame.push([b, 0.85 * level]);
        if (on(1) || on(3)) { cajon.push([b, 0.8 * level]); clap.push([b, 0.42 * level]); }
        conga.push([b, (s % 1 === 0 ? 0.42 : s % 0.5 === 0 ? 0.3 : 0.16) * level]);
      } else if (kind === "light") {
        if (on(0)) frame.push([b, 0.55 * level]);
        if (on(1) || on(3)) cajon.push([b, 0.5 * level]);
        if (on(2.5)) cajon.push([b, 0.28 * level]);
        if (on(1.5) || on(3.5)) conga.push([b, 0.22 * level]);
      } else if (kind === "half") {
        if (on(0)) frame.push([b, 0.45 * level]);
        if (on(2)) cajon.push([b, 0.38 * level]);
      }
    }
  }
}
const chime = (b, midi, vel = 0.45) => chimes.push([b, midi, 2, vel]);

// ── Hook: light groove from frame 0, then suspense into the GitHub push ─────
const g = B(c.github);
const four = B(c.starFour);
frame.push([0, 0.9]);
chords(0, g, ["F", "Dm", "Bb", "C"], 4);
groove(0, g, "light");
// Suspense: one held sus chord that stops dead on the "4"; conga eighths climb.
const susFrom = g;
["C"].forEach(() => CH.C.v.forEach((m) => vibesDry.push([susFrom, m, four - susFrom, 0.34])));
cello.push([susFrom, "cello", 36, four - susFrom, 0.5]);
for (let b = susFrom; b < four - 0.5 - 0.01; b += 0.5) conga.push([b, 0.12 + 0.3 * ((b - susFrom) / (four - susFrom))]);
chime(four, 84, 0.55); // 叮 — then silence

// ── Stars: silence; one small "womp" on the shrug ──────────────────────────
const shrug = B(c.shrug);
vibesDry.push([shrug, 68, 0.5, 0.36], [shrug + 0.5, 67, 1.2, 0.32]);

// ── Feedback: a message tone, then the music comes back warm ───────────────
const notify = B(c.notify);
chime(notify, 81, 0.5);
chime(notify + 0.5, 86, 0.45);
const challenge = B(c.challenge);
const go = B(c.go);
chords(B(c.issueOpen), challenge, ["Bb", "F", "Gm", "C"], 4, 0.38);
groove(B(c.issueOpen) + 0, challenge, "half");
chime(B(c.happy), 88, 0.32);
chime(B(c.happy) + 0.25, 91, 0.28);

// ── Challenge: build into "开始" ───────────────────────────────────────────
CH.C.v.forEach((m, k) => vibes.push([challenge + k * 0.03, m, go - challenge + 0.5, 0.36]));
cello.push([challenge, "cello", 36, go - challenge, 0.65]);
for (let b = challenge; b < go - 0.5 - 0.01; b += 0.25) conga.push([b, 0.1 + 0.4 * ((b - challenge) / (go - challenge)) ** 1.5]);
for (let b = Math.max(challenge, go - 2); b < go - 0.5 - 0.01; b += 0.5) frame.push([b, 0.35 + 0.3 * ((b - (go - 2)) / 2)]);

// ── Sprint 1: drive to v0.13.0 ─────────────────────────────────────────────
const rel13 = B(c.release13);
frame.push([go, 1.0]);
clap.push([go, 0.6]);
chime(go, 84, 0.5);
chords(go, rel13, ["F", "CE", "Dm", "Bb"], 2, 0.4);
groove(go, rel13, "drive");
// Release hit and a short glissando.
frame.push([rel13, 1.0]);
clap.push([rel13, 0.55]);
[72, 76, 79, 84].forEach((m, i) => chime(rel13 + i * 0.25, m, 0.4 + i * 0.04));

// ── Demo: lighter, then a fake ending on "收工" ─────────────────────────────
const rest = B(c.rest);
const sprint2 = B(c.sprint2);
chords(rel13, rest, ["F", "Am", "Bb", "C"], 4, 0.36);
groove(rel13 + 2, rest, "light", 0.8);
// Cadence that rings out like the end of a song; the twist stays in its tail.
CH.F.v.forEach((m, k) => vibes.push([rest + k * 0.05, m, Math.max(2, sprint2 - rest - 0.5), 0.4]));
frame.push([rest, 0.5]);
chime(rest, 77, 0.35);
cello.push([rest, "cello", 41, Math.max(2, sprint2 - rest - 0.5), 0.45]);

// ── Sprint 2: slam back in, drive to v0.14.0 ────────────────────────────────
const rel14 = B(c.release14);
frame.push([sprint2, 1.0]);
clap.push([sprint2, 0.6]);
chords(sprint2, rel14, ["Dm", "Bb", "F", "C"], 2, 0.42);
groove(sprint2, rel14, "drive", 1.05);
frame.push([rel14, 1.0]);
clap.push([rel14, 0.55]);
[72, 76, 79, 84, 88].forEach((m, i) => chime(rel14 + i * 0.25, m, 0.4 + i * 0.04));

// ── Island: the climax, with a legato line over it ─────────────────────────
const island = B(c.islandName);
const farewell = B(c.farewell);
chords(rel14 + 2, farewell, ["Bb", "C", "Am", "Dm"], 4, 0.4);
groove(rel14 + 2, farewell, voiced ? "light" : "drive", voiced ? 0.85 : 0.9);
const tune = [[0, 77, 1.5], [1.5, 79, 0.5], [2, 81, 2], [4, 79, 1.5], [5.5, 77, 0.5], [6, 76, 2], [8, 72, 1.5], [9.5, 74, 0.5], [10, 76, 2], [12, 77, 3]];
for (const [d, m, len] of tune) if (island + d < farewell - 0.5) violin.push([island + d, "violin", m, len, voiced ? 0.32 : 0.5]);
// Farewell: a chord that lets go.
CH.F.v.forEach((m, k) => vibes.push([farewell + k * 0.05, m, 3, 0.34]));
frame.push([farewell, 0.5]);
chime(farewell, 79, 0.35);

// ── Tally, then the second dead stop on "仍然是 4" ─────────────────────────
const tally = B(c.tally);
const still = B(c.stillFour);
const fine = B(c.fine);
const thanks = B(c.thanks);
chords(tally, still, ["F", "C", "Dm", "Bb"], 2, 0.34, vibesDry);
groove(tally, still, "light", 0.9);
chime(still, 84, 0.75);
CH.F.v.forEach((m, k) => vibes.push([fine + k * 0.05, m, thanks - fine + 0.5, 0.3]));

// ── Thanks and brand ──────────────────────────────────────────────────────
const brand = B(c.brand);
const end = B(c.end);
chords(thanks, brand, ["Bb", "F", "Gm", "C"], 4, 0.36);
for (let b = thanks; b < brand - 0.01; b += 4) frame.push([b, 0.35]);
const warm = [[0, 72, 2], [2, 74, 1], [3, 76, 1], [4, 77, 3], [8, 76, 2], [10, 74, 2], [12, 72, 4]];
for (const [d, m, len] of warm) if (thanks + d < brand - 0.25) violin.push([thanks + d, "violin", m, len, voiced ? 0.26 : 0.42]);
[72, 76, 79, 84, 88].forEach((m, i) => chime(brand + i * 0.125, m, 0.35 + i * 0.04));
CH.F.v.forEach((m, k) => vibes.push([brand + k * 0.04, m, end - brand + 2, 0.42]));
cello.push([brand, "cello", 41, end - brand, 0.45]);
frame.push([brand, 0.6]);
[84, 88, 91].forEach((m, i) => chime(B(c.channels + 0.15 + i * 0.125), m, 0.3));

const cueNames = ["starFour", "shrug", "notify", "go", "release13", "rest", "sprint2", "release14", "farewell", "stillFour", "brand"];
const score = {
  bpm: 120,
  seconds: tl.seconds + 1.5,
  cues: Object.fromEntries(cueNames.map((n) => [n, c[n]])),
  brief: {
    scale: "one indie developer's small Windows app; a funny, honest diary, not a launch",
    motion: "UI cards and pills that pop, stamp and morph; a fast PR feed; a pill that changes shape",
    words: ["playful", "warm", "quick"],
    palette: {
      rhythm: { use: ["cajon", "conga", "framedrum", "clap"], why: "hand drums keep it light and human; the frame drum gives the sprints a low pulse without a kit" },
      harmony: { use: ["vibes", "cello"], why: "pedalled vibraphone chords ring into each other like a late-night studio; a bowed root under them" },
      melody: { use: ["violin"], why: "one legato line only where nobody is talking: the island and the thanks" },
      accent: { use: ["chimes"], why: "the 叮 on each 4, the message tone, release glissandi and the brand" },
    },
    avoid: "a drum kit, piano and glockenspiel (the last three films); evenly plucked melodies; any accent under a spoken word",
    ...(version === "A" ? {} : { sameAs: "the same film as Version A; this cut only re-times the score to its narration" }),
  },
  parts: [
    { group: "vibes", notes: vibes },
    { group: "vibes", release: 0.06, send: 0.06, notes: vibesDry },
    { group: "cajon", notes: cajon },
    { group: "conga", notes: conga },
    { group: "framedrum", notes: frame },
    { group: "clap", notes: clap },
    { group: "chimes", notes: chimes },
  ],
  strings: [...cello, ...violin].sort((a, b) => a[0] - b[0]),
};
const target = path.join(ROOT, "audio", `score.${version}.json`);
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, JSON.stringify(score, null, 1) + "\n");
console.log(`score.${version}.json: ${score.seconds} s, ${vibes.length + vibesDry.length} vibes, ${frame.length + cajon.length + conga.length} drums`);
