// The sequel: timeline (src/ep2<cut>.json), score (acoustic-score skill) and mix (public/audio/ep2<cut>.wav).
// Film A: K-drama cold open → languages → title → the tally → the Saturday → downloads → hardware → stars → themes → brand.
// Film B: the tally from frame 0 → the cat → title → the Saturday → the K-drama as the demo → languages → … (same tail).
// usage: node feedback-sequel/scripts/film.mjs <A|B|AS|BS> [--mix-only] [--stems]
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

// AS / BS: the Shorts cuts (under 60 s). Same film without the hardware and themes chapters (and without the cat's aside in B); the stars hand straight to the brand.
const FILM = ["A", "B", "AS", "BS"].includes(process.argv[2]) ? process.argv[2] : "A";
const SHORT = FILM.endsWith("S");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const P = (...xs) => path.join(ROOT, ...xs);
const ff = (...args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args]);
// The acoustic-score skill lives in ~/.codex/skills (override with ACOUSTIC_SCORE_DIR).
const SKILL = process.env.ACOUSTIC_SCORE_DIR ?? path.join(os.homedir(), ".codex", "skills", "acoustic-score");
const r3 = (x) => Number(x.toFixed(3));
const up = (x) => Math.ceil(r3(x) * 2 - 1e-6) / 2; // next point of the 120 BPM grid (0.5 s)
const W = P(`out/work/ep2${FILM}`);
const D = P("vo/ko"); // the three Korean lines (Drama 3, trimmed)
fs.mkdirSync(W, { recursive: true });
fs.mkdirSync(P("public/vo"), { recursive: true });
fs.mkdirSync(P("public/audio"), { recursive: true });

function wavInfo(file) {
  const buf = fs.readFileSync(file);
  let o = 12, rate = 48000, ch = 1, data = 0, n = 0;
  while (o < buf.length) {
    const id = buf.toString("ascii", o, o + 4), sz = buf.readUInt32LE(o + 4);
    if (id === "fmt ") { ch = buf.readUInt16LE(o + 10); rate = buf.readUInt32LE(o + 12); }
    if (id === "data") { data = o + 8; n = sz / (2 * ch); break; }
    o += 8 + sz + (sz % 2);
  }
  return { buf, o: data, n, rate, ch };
}
const seconds = (f) => { const w = wavInfo(f); return w.n / w.rate; };
function envelope(file) {
  const { buf, o, n, rate, ch } = wavInfo(file);
  const hop = Math.round(rate / 30), out = [];
  for (let i = 0; i < n; i += hop) {
    let s = 0; const e = Math.min(n, i + hop);
    for (let k = i; k < e; k++) { const v = buf.readInt16LE(o + k * 2 * ch) / 32768; s += v * v; }
    out.push(Math.sqrt(s / Math.max(1, e - i)));
  }
  const pk = Math.max(...out) || 1;
  return out.map((v) => Number(Math.min(1, v / pk).toFixed(2)));
}

const prs = JSON.parse(fs.readFileSync(P("src/prs.json"), "utf8"));
// The narration says these numbers; stop if GitHub no longer agrees with the recorded lines.
if (prs.merged !== 108 || prs.saturday.length !== 44 || prs.stars !== 8) throw new Error(`numbers changed: ${prs.merged} merged, ${prs.saturday.length} on Saturday, ${prs.stars} stars`);

const manifest = JSON.parse(fs.readFileSync(P("vo/lines/manifest.json"), "utf8"));
const script = JSON.parse(fs.readFileSync(P("vo/script.json"), "utf8"));
const roleOf = Object.fromEntries(script.lines.map((l) => [l.id, l.role]));
const L = (id) => { const e = manifest.lines[id]; if (!e) throw new Error(`no line ${id}`); return e; };
const sec = (id) => L(id).seconds;
/** Start (s, within the line) of the caption chunk that holds `re`. */
const capAt = (id, re) => (L(id).captions.find((c) => re.test(c.text)) ?? { start: 0 }).start;
const dur = { w1: seconds(path.join(D, "w1.wav")), m1: seconds(path.join(D, "m1.wav")), w2: seconds(path.join(D, "w2.wav")) };

const ORDER = (FILM[0] === "A"
  ? ["drama", "lang", "title", "tally", "weekend", "download", "accel", "stars", "themes", "brand"]
  : ["tally", "b1", "title", "weekend", "d1", "drama", "lang", "download", "accel", "stars", "themes", "brand"]).filter((n) => !SHORT || !["accel", "themes", "b1"].includes(n));

// ── Score material (the series' sound: episode 1's short-video pop and its hook, F major) ──
const B = (s) => r3(s * 2);
const piano = [], stabs = [], strings = [], sub = [], chimes = [], swells = [];
const drums = { kick: [], clap: [], snare: [], hat: [], openhat: [], crash: [], boom: [], rim: [], tom: [] };
const toms = [];
const hit = (g, b, v) => drums[g].push([r3(b), v]);
const tom = (b, step, v) => toms.push([r3(b), step, v]);
const land = (b, big = 1) => { hit("crash", b, 0.6 * big); hit("kick", b, 1); hit("boom", b, 0.55 * big); };
const CH = { F: { p: [57, 60, 65, 69], r: 29 }, Dm: { p: [57, 62, 65, 69], r: 38 }, Bb: { p: [58, 62, 65, 70], r: 34 }, C: { p: [55, 60, 64, 67], r: 36 } };
const HOOK = [
  [[0, 72, 0.5], [0.5, 77, 0.5], [1, 81, 0.75], [1.75, 79, 0.25], [2, 77, 0.5], [2.5, 81, 1.5]],
  [[0.5, 81, 0.5], [1, 84, 0.5], [1.5, 81, 0.5], [2, 79, 0.5], [2.5, 77, 1.5]],
  [[0, 72, 0.5], [0.5, 77, 0.5], [1, 81, 0.75], [1.75, 79, 0.25], [2, 77, 0.5], [2.5, 86, 1.5]],
  [[0.5, 84, 0.5], [1, 82, 0.5], [1.5, 81, 0.5], [2, 79, 2]],
];
const HOME = [[0.5, 84, 0.5], [1, 82, 0.5], [1.5, 81, 0.5], [2, 79, 0.5], [2.5, 76, 0.5], [3, 77, 1]];
const hookBar = (at, bar, until, vel) => { for (const [o, m, len] of bar) { const b = at + o; if (b < until - 0.01) strings.push([r3(b), "violin", m, r3(Math.min(len, until - b)), vel]); } };
/** One bar of chord: pedalled pad, plus dry stabs and the 808 when `drive`. */
const bar = (b, name, until, { vel = 0.4, drive = true } = {}) => {
  const ch = CH[name], len = Math.min(4, until - b);
  if (len <= 0.01) return;
  piano.push([r3(b), ch.p, r3(len + 0.4), vel]);
  if (!drive) { sub.push([r3(b), ch.r, r3(Math.min(3.5, len)), 0.8]); return; }
  for (const [o, l, v] of [[0, 0.45, 1], [1.5, 0.4, 0.8], [3, 0.45, 0.9]]) if (o < len - 0.01) ch.p.forEach((m) => stabs.push([r3(b + o), m, l, vel * 0.9 * v]));
  for (const [o, l, m, v] of [[0, 1.4, 0, 0.95], [1.5, 0.9, 0, 0.75], [2.5, 0.9, 12, 0.7], [3.5, 0.45, 0, 0.6]]) if (o < len - 0.01) sub.push([r3(b + o), ch.r + m, l, v]);
};
/** Four on the floor, claps on 2 and 4, eighth hats (sixteenths when `busy`), over [from, to). */
const groove = (from, to, { level = 1, busy = false, kick = true } = {}) => {
  for (let b = from; b < to - 0.01; b += 0.25) {
    const pos = r3((b - from) % 4), on = Number.isInteger(r3(b - from));
    if (on && kick) hit("kick", b, 0.9 * level);
    if (pos === 1 || pos === 3) hit("clap", b, 0.7 * level);
    if (r3((b - from) % 0.5) === 0) hit("hat", b, (on ? 0.5 : 0.32) * level);
    else if (busy) hit("hat", b, 0.2 * level);
  }
};
/** A stretch of the pop: groove, a chord per bar, the hook line. */
const pop = (from, to, prog, { level = 0.9, busy = false, hook = 0, vel = 0.4, melody = true } = {}) => {
  groove(from, to, { level, busy });
  for (let b = from, i = 0; b < to - 0.01; b += 4, i++) {
    bar(b, prog[i % prog.length], to, { vel });
    if (melody) hookBar(b, HOOK[(hook + i) % 4], to, 0.34);
  }
};

// ── Chapters: each takes its start (s), sets cues in T, writes its music, returns its end ──
const T = {};
const spans = [];
const VO = [];
const say = (id, at) => { if (T[id] !== undefined) throw new Error(`cue name ${id} is already taken`); T[id] = r3(at); VO.push(id); return r3(at + sec(id)); };
const cueNames = [];
const cue = (...names) => cueNames.push(...names);

const chapters = {
  drama(s) {
    T.dIn = s;
    T.w1 = r3(s + (s > 0 ? 0.7 : 0.35));
    T.drag = r3(T.w1 + 0.75); T.release = r3(T.drag + 0.55);
    T.shot2 = r3(T.w1 + dur.w1 + 0.3); T.m1 = r3(T.shot2 + 0.15);
    T.shot3 = r3(T.m1 + dur.m1 + 0.2); T.w2 = r3(T.shot3 + 0.12);
    T.stop = r3(T.w2 + dur.w2 + 0.15);
    const end = say("k1", T.stop + 0.85) + 0.35;
    // An A minor piano arpeggio, cello and a weepy violin. Once the chicken line has been read the melodrama
    // gives up: three sagging semitone steps and a long low last note on the freeze (the "wah, wah, wah, waaah").
    const b0 = B(s), sagB = B(T.stop) - 2.7, stopB = sagB;
    [[0, 70, 62, 0.85], [0.9, 69, 61, 0.85], [1.8, 68, 60, 0.85], [2.7, 67, 55, 1.45]].forEach(([o, hi, lo, len], i) => {
      strings.push([r3(sagB + o), "violin", hi, len, 0.5 + 0.04 * i], [r3(sagB + o), "cello", lo - 12, len, 0.6 + 0.05 * i]);
      piano.push([r3(sagB + o), [lo - 24], len, 0.34]);
    });
    hit("boom", B(T.stop), 0.5); hit("kick", B(T.stop), 0.7);
    const prog = [
      { arp: [45, 52, 57, 60, 64, 60, 57, 52], cello: 45 }, { arp: [41, 48, 53, 57, 60, 57, 53, 48], cello: 41 },
      { arp: [48, 55, 60, 64, 67, 64, 60, 55], cello: 48 }, { arp: [43, 50, 55, 59, 62, 59, 55, 50], cello: 43 },
    ];
    const weep = [[0, 76, 3], [3, 74, 1], [4, 72, 3], [7, 71, 1], [8, 72, 2], [10, 74, 2], [12, 71, 4], [16, 76, 4]];
    for (let b = b0 + 0.25, i = 0; b < stopB - 0.01; b += 4, i++) {
      const ch = prog[i % 4];
      ch.arp.forEach((m, k) => { const at = b + k * 0.5; if (at < stopB - 0.05) piano.push([r3(at), [m], r3(Math.min(1.5, stopB - at)), 0.3 + (k === 0 ? 0.08 : 0)]); });
      strings.push([r3(b), "cello", ch.cello, r3(Math.min(4, stopB - b)), 0.42]);
    }
    for (const [o, m, len] of weep) { const at = b0 + 2.25 + o; if (at < stopB - 0.1) strings.push([r3(at), "violin", m, r3(Math.min(len, stopB - at)), 0.34]); }
    return r3(end);
  },
  lang(s) {
    // Still on the frozen drama, in free time: the frame wakes round the Korean line, then the same line in ten more languages, faster and faster.
    T.glint = r3(s + 0.3);
    const e0 = say("l0", s + 0.1);
    const l1 = r3(e0 + 0.3);
    const e1 = say("l1", l1);
    let at = r3(l1 + 0.35);
    [0.45, 0.4, 0.34, 0.29, 0.25, 0.21, 0.18, 0.15, 0.13, 0.12].forEach((gap, i) => { T[`lg${i + 1}`] = at; at = r3(at + gap); });
    T.plus = r3(Math.max(T.lg10 + 0.42, l1 + capAt("l1", /30\+/) + 0.5));
    const end = say("l2", Math.max(T.plus + 0.9, e1 + 0.35)) + 0.4;
    chimes.push([B(T.glint), 81, 2, 0.4]);
    [72, 74, 76, 77, 79, 81, 83, 84, 86, 88].forEach((m, i) => { const b = B(T[`lg${i + 1}`]); hit("rim", b, 0.55 + 0.04 * i); chimes.push([b, m, 1, 0.34 + 0.02 * i]); });
    const pb = B(T.plus); hit("kick", pb, 1); hit("clap", pb, 1); hit("boom", pb, 0.5); chimes.push([pb, 89, 2.5, 0.5]); stabs.push([pb, 77, 0.5, 0.3], [pb, 81, 0.5, 0.3], [pb, 84, 0.5, 0.3]);
    cue("glint", "lg1", "lg2", "lg3", "lg4", "lg5", "lg6", "lg7", "lg8", "lg9", "lg10", "plus");
    T.dramaOut = up(end);
    return T.dramaOut;
  },
  title(s) {
    T.hook = s; T.t2 = s + 0.5; T.t3 = s + 1; T.ep = s + 2;
    T.a1 = r3(T.ep - L("a1").captions[1].start); VO.push("a1");
    const hb = B(s);
    land(hb); hit("kick", B(T.t2), 1); hit("clap", B(T.t2), 0.8); hit("kick", B(T.t3), 1); hit("clap", B(T.t3), 0.9);
    for (let b = hb + 2.5; b < hb + 4; b += 0.5) hit("hat", b, 0.4);
    hit("kick", hb + 3, 0.8);
    hit("kick", B(T.ep), 1); hit("clap", B(T.ep), 1); chimes.push([B(T.ep), 84, 2, 0.5]);
    bar(hb, "F", hb + 4, { vel: 0.42, drive: false });
    groove(hb + 4, hb + 6, { level: 0.8 }); bar(hb + 4, "C", hb + 6, { vel: 0.36 });
    cue("hook", "t2", "t3", "ep");
    T.titleOut = s + 3;
    return s + 3;
  },
  tally(s) {
    // The counter rolls while the line is read and lands on the grid just after "一百零八".
    T.tally = s;
    const into = capAt("p1", /108/) + 1.15;
    T.cnt = up(s + 0.1 + into);
    const e1 = say("p1", T.cnt - into);
    T.days = Math.round((T.p1 + capAt("p1", /8 天/) + 0.15) * 4) / 4;
    const e2 = say("p2", Math.max(e1 + 0.3, T.cnt + 0.6));
    T.ver1 = up(T.p2 + 0.45); T.ver2 = T.ver1 + 0.5;
    const end = up(Math.max(e2 + 0.3, T.ver2 + 0.75));
    T.tallyOut = end;
    const b0 = B(s), cb = B(T.cnt);
    if (s === 0) { hit("kick", 0, 1); hit("crash", 0, 0.5); hit("boom", 0, 0.5); } else land(b0, 0.8);
    pop(b0, cb, ["F", "Dm"], { busy: true, hook: 0 });
    hit("clap", B(T.days), 0.9); hit("rim", B(T.days), 0.9); chimes.push([B(T.days), 81, 1.5, 0.45]);
    swells.push([r3(cb - 2), "swell-1-5s", 0.45]);
    land(cb); chimes.push([cb, 84, 2, 0.5]);
    pop(cb, B(end), ["Bb", "C"], { hook: 2 });
    [T.ver1, T.ver2].forEach((v, i) => { hit("snare", B(v), 0.85); hit("boom", B(v), 0.4); chimes.push([B(v), [77, 84][i], 2, 0.5]); });
    cue("days", "cnt", "ver1", "ver2");
    return end;
  },
  b1(s) {
    // Film B's hook: the music stops and the cat asks about the stars.
    T.hushB = s;
    const end = up(say("b1", s + 0.3) + 0.35);
    hit("kick", B(s), 1); hit("clap", B(s), 0.9);
    cue("hushB");
    T.tallyOut = end;
    return end;
  },
  weekend(s) {
    T.wk = s;
    const e3 = say("p3", s + 0.1);
    T.sweep0 = r3(s + 0.6);
    T.wkn = up(T.p3 + capAt("p3", /44/) + 1.5);
    T.hush2 = up(Math.max(e3 + 0.15, T.wkn + 0.75));
    const end = up(say("p4", T.hush2 + 0.25) + 0.4);
    T.wkOut = end;
    const b0 = B(s), wb = B(T.wkn), hb = B(T.hush2);
    land(b0, 0.8);
    pop(b0, hb, ["Dm", "Bb", "C"], { busy: true, hook: 1 });
    swells.push([r3(wb - 2), "swell-1-5s", 0.45]);
    land(wb); chimes.push([wb, 86, 2, 0.5]);
    hit("kick", hb, 1); hit("clap", hb, 0.9);
    cue("wk", "wkn", "hush2");
    return end;
  },
  d1(s) {
    T.d1s = s;
    const end = up(say("d1", s + 0.1) + 0.25);
    const b0 = B(s);
    land(b0, 0.7); bar(b0, "F", B(end), { vel: 0.4, drive: false });
    for (let b = b0 + 0.5; b < B(end) - 0.01; b += 0.5) hit("hat", b, 0.34);
    swells.push([r3(B(end) - 3), "swell-1-5s", 0.4]);
    cue("d1s");
    return end;
  },
  download(s) {
    // The model download stalls on the main site, fails, switches to ModelScope and finishes.
    T.dl = s;
    const e = say("s2", s + 0.1);
    T.swap = up(Math.max(s + 2.75, T.s2 + capAt("s2", /镜像/) + 0.75));
    T.fail = T.swap - 1; T.stall = T.fail - 0.75; // fails as "连不上" is said, switches on "国内镜像"
    T.done = T.swap + 1;
    const end = up(Math.max(T.done + 0.75, e + 0.35));
    T.dlOut = end;
    const b0 = B(s), fb = B(T.fail), sb = B(T.swap);
    land(b0, 0.7);
    bar(b0, "Dm", fb, { vel: 0.36, drive: false });
    for (let b = b0 + 0.5; b < fb - 0.01; b += 0.5) hit("hat", b, 0.36);
    hit("rim", fb, 0.9); tom(fb, 0, 0.9); hit("boom", fb, 0.45);
    land(sb, 0.9); chimes.push([sb, 81, 2, 0.45]);
    pop(sb, B(end), ["F", "C"], { busy: true, hook: 0 });
    hit("clap", B(T.done), 1); hit("boom", B(T.done), 0.5); hit("snare", B(T.done), 0.8); chimes.push([B(T.done), 84, 2, 0.5], [r3(B(T.done) + 0.125), 89, 2, 0.5]);
    cue("dl", "fail", "swap", "done");
    return end;
  },
  accel(s) {
    T.acc = s;
    const e = say("h2", s + 0.1);
    T.ac1 = up(T.h2 + capAt("h2", /CPU/) - 0.1); T.ac2 = T.ac1 + 0.5; T.ac3 = T.ac2 + 0.5;
    T.hop1 = T.ac3 + 0.5; T.hop2 = T.hop1 + 0.25; T.hop3 = T.hop2 + 0.25;
    T.pick = up(Math.max(T.hop3 + 0.25, T.h2 + capAt("h2", /谁合适/) + 0.5));
    const end = up(Math.max(T.pick + 1, e + 0.35));
    T.accOut = end;
    const b0 = B(s);
    land(b0, 0.8);
    pop(b0, B(T.pick), ["Bb", "C"], { hook: 2 });
    [77, 81, 84].forEach((m, i) => { const b = B(T[`ac${i + 1}`]); tom(b, [0, 2, 4][i], 0.75); hit("rim", b, 0.8); chimes.push([b, m, 1.5, 0.5]); });
    [T.hop1, T.hop2, T.hop3].forEach((h) => hit("rim", B(h), 0.6));
    land(B(T.pick)); chimes.push([B(T.pick), 89, 2.5, 0.5]);
    pop(B(T.pick), B(end), ["F"], { hook: 3 });
    cue("acc", "ac1", "ac2", "ac3", "pick");
    return end;
  },
  stars(s) {
    T.star = s; say("a4", s + 0.1); T.pop = s + 1;
    [2.5, 3, 3.5, 4].forEach((o, i) => { T[`split${i + 1}`] = s + o; });
    T.x2 = s + 4.5; say("c3", T.x2 + 0.3);
    const b0 = B(s), x2 = B(T.x2);
    groove(b0, x2, { level: 0.85 });
    bar(b0, "Dm", b0 + 4, { vel: 0.36 }); bar(b0 + 4, "Bb", b0 + 8, { vel: 0.38 }); bar(b0 + 8, "C", x2, { vel: 0.4 });
    hit("crash", b0, 0.6); hit("boom", b0, 0.5);
    hookBar(b0, HOOK[1], x2, 0.36); hookBar(b0 + 4, HOOK[2], B(T.split1), 0.36);
    hit("clap", B(T.pop), 0.9); hit("openhat", B(T.pop), 0.5);
    [77, 79, 81, 84].forEach((m, i) => { const b = B(T[`split${i + 1}`]); hit("rim", b, 0.9); tom(b, [0, 2, 4, 7][i], 0.75); chimes.push([b, m, 1.5, 0.5 + 0.05 * i]); });
    swells.push([x2, "swell-1-5s", 0.5]);
    hit("kick", x2, 1); hit("clap", x2, 1); hit("boom", x2, 0.5);
    cue("star", "pop", "split1", "split2", "split3", "split4", "x2");
    return s + 6;
  },
  themes(s) {
    T.drop = s; say("a6", s + 0.1);
    [3, 3.5, 4, 4.5].forEach((o, i) => { T[`th${i + 1}`] = s + o; });
    T.fan = s + 5; T.hush = s + 6;
    const e = say("c4", T.hush + 0.2);
    say("a7", e + 0.3);
    T.gather = s + 8.5;
    [0, 0.125, 0.25, 0.375].forEach((o, i) => { T[`flip${i + 1}`] = r3(T.gather + o); });
    const drop = B(s), hush = B(T.hush), gather = B(T.gather);
    land(drop);
    groove(drop, hush, { busy: true });
    bar(drop, "F", drop + 4, { vel: 0.42 }); bar(drop + 4, "Dm", drop + 8, { vel: 0.42 }); bar(drop + 8, "Bb", hush, { vel: 0.44 });
    hookBar(drop, HOOK[0], hush, 0.34); hookBar(drop + 4, HOOK[1], B(T.th1), 0.34);
    swells.push([B(T.th1), "swell-2s", 0.55]);
    [72, 77, 81, 84].forEach((m, i) => { const b = B(T[`th${i + 1}`]); hit("crash", b, 0.42); hit("boom", b, 0.4); hit("snare", b, 0.85); chimes.push([b, m, 2, 0.55]); stabs.push([b, m + 12, 0.4, 0.3]); });
    hit("crash", B(T.fan), 0.6); hit("boom", B(T.fan), 0.5);
    hookBar(B(T.fan), [[0, 86, 1.5]], hush, 0.42);
    hit("kick", hush, 1); hit("clap", hush, 0.9);
    [0, 1, 2, 3].forEach((i) => { const b = B(T[`flip${i + 1}`]); tom(b, [0, 2, 4, 7][i], 0.6 + 0.1 * i); hit("hat", b, 0.5); });
    hit("snare", gather + 0.75, 0.7); hit("snare", gather + 0.875, 0.85);
    cue("drop", "th1", "th2", "th3", "th4", "fan", "hush", "flip1", "flip2", "flip3", "flip4");
    return s + 9;
  },
  brand(s) {
    T.brand = s; say("e1n", s + 0.3);
    T.nine = s + 3.5; T.live = s + 4.5; T.fin = s + 5.5;
    T.e3 = r3(T.fin - L("e3").captions[1].start); VO.push("e3");
    const brand = B(s), fin = B(T.fin);
    land(brand); chimes.push([brand, 77, 3, 0.5], [r3(brand + 0.125), 81, 3, 0.45], [r3(brand + 0.25), 84, 3, 0.45], [r3(brand + 0.375), 89, 3, 0.5]);
    bar(brand, "F", brand + 4, { vel: 0.4, drive: false }); bar(brand + 4, "Bb", brand + 8, { vel: 0.38, drive: false }); bar(brand + 8, "C", fin, { vel: 0.38, drive: false });
    for (let b = brand; b < fin - 0.01; b += 0.5) { const pos = r3((b - brand) % 4); if (pos === 0 && b > brand) hit("kick", b, 0.75); if (pos === 2) hit("clap", b, 0.6); hit("hat", b, Number.isInteger(b - brand) ? 0.34 : 0.22); }
    hookBar(brand, HOOK[3], brand + 4, 0.4); hookBar(brand + 4, HOME, brand + 8, 0.4);
    hit("clap", B(T.nine), 0.8); hit("rim", B(T.nine), 0.8); chimes.push([B(T.nine), 84, 2, 0.45]);
    hit("rim", B(T.live), 0.6); chimes.push([B(T.live), 81, 2, 0.4]);
    hit("kick", fin, 1); hit("boom", fin, 0.5); hit("crash", fin, 0.45);
    piano.push([fin, [53, 57, 60, 65, 69], 5, 0.42]); sub.push([fin, 29, 3, 0.8]); chimes.push([fin, 89, 4, 0.5]);
    strings.push([fin, "violin", 77, 4, 0.36]);
    cue("brand", "nine", "live", "fin");
    return s + 7.5;
  },
};

let at = 0;
for (const name of ORDER) {
  const start = name === "drama" || name === "lang" ? at : up(at);
  const end = chapters[name](start);
  spans.push({ name, start, end: r3(end) });
  at = end;
}
if (T.dramaOut === undefined) throw new Error("no drama");
// In film B the drama is followed by the download chapter, so its exit is that chapter's start.
const total = at;

const SUBS = [
  // Translations: the app's own model and prompt (HY-MT1.5-1.8B Q4_K_M, 0.2.7 core, zh target), 3 runs each, identical (Dec 12).
  { ko: "어떻게 나한테 이럴 수 있어?!", zh: "你怎么能这样对我呢？！", start: r3(T.w1 - 0.05), end: r3(T.shot2 - 0.02) },
  { ko: "미안해... 나도 어쩔 수 없었어.", zh: "对不起……我也无能为力啊。", start: r3(T.m1 - 0.05), end: r3(T.shot3 - 0.02) },
  { ko: "그거 내 후라이드 치킨이었어!!", zh: "那可是我的炸鸡啊！！", start: r3(T.w2 - 0.05), end: r3(T.dramaOut - 0.2) },
];
// The same line through the app's model (tools/mt-langs.mjs, 3 identical runs each, Dec 13); only languages whose output is right are shown.
const mt = JSON.parse(fs.readFileSync(P("translations/chicken-langs.json"), "utf8"));
const LANGS = ["en", "ja", "fr", "es", "it", "pt", "tr", "id", "hi", "yue"].map((tag) => {
  const e = mt[tag]; if (new Set(e.runs).size !== 1) throw new Error(`unstable translation: ${tag}`);
  return { tag, name: e.zh, text: e.runs[0] };
});
const voice = (id) => ({ start: T[id], end: r3(T[id] + dur[id]), env: envelope(path.join(D, `${id}.wav`)) });
for (const id of VO) fs.copyFileSync(P("vo/lines", L(id).file), P("public/vo", `${id}.wav`));
const line = (id) => {
  const e = L(id), s = T[id];
  return { id, role: roleOf[id], text: e.text, start: s, end: r3(s + e.seconds), env: envelope(P("public/vo", `${id}.wav`)), captions: e.captions.map((c) => ({ text: c.text, start: r3(s + c.start) })) };
};
VO.sort((a, b) => T[a] - T[b]);
const film = {
  film: FILM, seconds: total, cues: T, ch: spans, subs: SUBS, langs: LANGS,
  voices: { w1: voice("w1"), m1: voice("m1"), w2: voice("w2") }, lines: VO.map(line),
};
fs.writeFileSync(P(`src/ep2${FILM}.json`), JSON.stringify(film));

// ── Score ──
strings.sort((a, b) => a[0] - b[0]);
const score = {
  bpm: 120, seconds: total + 1,
  cues: Object.fromEntries(cueNames.map((n) => [n, T[n]])),
  brief: {
    scale: "episode 2 of a funny developer diary: a ten-second K-drama parody inside the series' own fast short-video pop",
    motion: "rain and slow push-ins that stop dead; counters that land, a day of merges sweeping by, stars that split on the beat, windows that drop in on four hits",
    words: ["melodramatic", "then catchy", "punchy"],
    palette: {
      rhythm: { use: ["kick", "clap", "snare", "hat", "openhat", "crash", "boom", "rim", "tom", "swell"], why: "the series' tight four-on-the-floor; toms and rims count the star splits, the hardware tiles and the theme flips" },
      harmony: { use: ["piano", "piano-dry", "sub808", "cello"], why: "the drama's piano arpeggio and cello; then pedalled chords, dry stabs and the 808 from episode 1" },
      melody: { use: ["violin"], why: "a weepy line for the drama; then episode 1's hook, bowed and joined, so the series has one tune" },
      accent: { use: ["chimes"], why: "a rising note per language, per star and per theme, and the brand glissando" },
    },
    avoid: "music under the cat's lines; even plucked melodies; an epic trailer sound",
    sameAs: "a sequel: it reuses episode 1's pop palette and hook on purpose, so the two films sound like one series",
    defaultReason: "the series' genre is short-video pop, whose core is a kit, piano and bass",
  },
  bank: [{ group: "sub808", file: "../../../audio/sounds/sub808.wav", pitched: true, root: 29 }],
  voices: {
    sub808: { gain: 0.16, pan: 0, send: 0, attack: 0.002, release: 0.08 },
    violin: { gain: 1.0, attack: 0.04, release: 0.15, pan: -0.08, send: 0.3 },
    cello: { gain: 0.9, attack: 0.25, release: 0.4, send: 0.35 },
    piano: { gain: 0.15, attack: 0.004, release: 0.5, pan: -0.06, send: 0.36 },
    "piano-dry": { gain: 0.15, attack: 0.002, release: 0.2, pan: 0.06, send: 0.18 },
    kick: { gain: 0.44, release: 0.08 },
    clap: { gain: 1.0, release: 0.08, pan: -0.05, send: 0.2 },
    snare: { gain: 0.5, release: 0.1, send: 0.2 },
    hat: { gain: 0.58, release: 0.05, pan: -0.25, send: 0.05 },
    openhat: { gain: 0.31, release: 0.12, pan: 0.25, send: 0.08 },
    rim: { gain: 0.6, release: 0.08, pan: 0.2, send: 0.15 },
    crash: { gain: 0.19, release: 0.25, pan: 0.15, send: 0.25 },
    boom: { gain: 0.27, release: 0.5, send: 0.12 },
    chimes: { gain: 0.16, attack: 0.002, release: 1, pan: 0.2, send: 0.42 },
  },
  parts: [
    ...Object.entries(drums).filter(([g]) => g !== "tom").map(([group, notes]) => ({ group, notes })),
    { group: "piano-dry", notes: stabs },
    { group: "sub808", notes: sub },
    { group: "chimes", notes: chimes },
  ],
  hits: { tom: toms, swell: swells },
  piano,
  strings,
};
fs.writeFileSync(path.join(W, "score.json"), JSON.stringify(score, null, 1));
const extra = process.argv.includes("--stems") ? ["--stems", path.join(W, "stems")] : [];
if (!process.argv.includes("--mix-only")) execFileSync("node", [path.join(SKILL, "scripts", "render-score.mjs"), path.join(W, "score.json"), path.join(W, "score.wav"), "--ffmpeg", "ffmpeg", "--film", `Feedback sequel (${FILM})`, ...extra], { stdio: "inherit" });

// ── Mix: rain bed, score (ducked under speech), Korean voices (a little wet), the cat and the narrator ──
const ms = (s) => Math.round(s * 1000);
const ko = ["w1", "m1", "w2"], inputs = [], chain = [];
const rainLen = r3(T.stop - T.dIn + 0.1);
inputs.push("-f", "lavfi", "-i", `anoisesrc=color=pink:amplitude=0.5:d=${rainLen}:r=48000`, "-i", path.join(W, "score.wav"));
ko.forEach((id) => inputs.push("-i", path.join(D, `${id}.wav`)));
VO.forEach((id) => inputs.push("-i", P("public/vo", `${id}.wav`)));
chain.push(`[0]highpass=f=900,lowpass=f=7000,volume=0.09,tremolo=f=0.4:d=0.3,afade=t=in:d=0.3,afade=t=out:st=${r3(rainLen - 0.1)}:d=0.08,aformat=channel_layouts=stereo,adelay=${ms(T.dIn)}|${ms(T.dIn)}[rain]`);
ko.forEach((id, i) => chain.push(`[${2 + i}]adelay=${ms(T[id])}|${ms(T[id])},aecho=0.8:0.5:40:0.18[k${i}]`));
VO.forEach((id, i) => chain.push(`[${5 + i}]adelay=${ms(T[id])}|${ms(T[id])}[v${i}]`));
// v3 ruling: the Korean voices lead the drama (voices up, music down there); they also duck the music.
chain.push(`[k0][k1][k2]amix=inputs=3:normalize=0,volume=3.0,alimiter=limit=0.89:attack=3:release=60,aformat=channel_layouts=stereo,asplit=2[ko][kokey]`);
chain.push(`${VO.map((_, i) => `[v${i}]`).join("")}amix=inputs=${VO.length}:normalize=0,volume=1.6,aformat=channel_layouts=stereo,asplit=2[zh][key]`);
chain.push(`[1]aformat=channel_layouts=stereo,volume='if(between(t,${T.dIn},${r3(T.k1 + 0.1)}),0.42,1)':eval=frame[mus0]`);
// apad: the sidechain ends with its key, which would cut the mix at the last spoken word.
chain.push(`[key][kokey]amix=inputs=2:normalize=0,apad[key2]`);
chain.push(`[mus0][key2]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=260:makeup=1[mus]`);
chain.push(`[rain][mus][ko][zh]amix=inputs=4:normalize=0,atrim=0:${total},afade=t=in:d=0.02,afade=t=out:st=${r3(total - 1.2)}:d=1.2`);
ff(...inputs, "-filter_complex", chain.join(";"), "-ar", "48000", "-c:a", "pcm_s16le", path.join(W, "mix-raw.wav"));
ff("-i", path.join(W, "mix-raw.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "pcm_s16le", P(`public/audio/ep2${FILM}.wav`));
console.log(JSON.stringify({ film: FILM, total, spans, T }));
