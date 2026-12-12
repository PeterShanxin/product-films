import { sourceFont, sourceSizeFor } from "../../launch-15s/src/film/Footage";
import { HERO, MONTAGE, type Scene } from "../../launch-15s/src/film/scenes";
import { fitSize, measure } from "../../launch-15s/src/film/text";
import { FONT_DISPLAY, FONT_TEXT, fontFor } from "../../launch-15s/src/film/theme";
import { ICON, iconPart, type Rect } from "../../launch-15s-v2/src/film/base";
import { L, WIDE, unproject } from "./camera";
import { F, H, W } from "./clock";

// The film's subtitle lines are launch-15s's reviewed pairs. The relay skips
// the light-plate scene and keeps eight cuts.
export const RELAY: readonly Scene[] = [0, 1, 2, 3, 5, 6, 7, 9].map((i) => MONTAGE[i]);
export const SCENES: readonly Scene[] = [HERO, ...RELAY];

export type TextStyle = "hook" | "source" | "plate";

export interface TextSpec {
  text: string;
  font: string;
  size: number;
  cx: number;
  cy: number;
  style: TextStyle;
}

function hookSpec(text: string, lang: string, cap = 184): TextSpec {
  const fontOf = (s: number) => `700 ${s}px ${fontFor(lang, FONT_DISPLAY)}`;
  const size = fitSize(text, fontOf, cap, 1660);
  return { text, font: fontOf(size), size, cx: W / 2, cy: H / 2, style: "hook" };
}

function sourceSpec(scene: Scene): TextSpec {
  const line = scene.lines[0];
  const size = sourceSizeFor(line, scene.source, L);
  return { text: line.source, font: sourceFont(scene.source, size), size, cx: W / 2, cy: L.box.y + L.box.h / 2, style: "source" };
}

function plateSpec(scene: Scene): TextSpec {
  const text = scene.lines[0].translation;
  const fontOf = (s: number) => `500 ${s}px ${fontFor(scene.target, FONT_TEXT)}`;
  const size = fitSize(text, fontOf, L.plateTextSize, L.plate.w - 40 * L.k);
  // overlay.css pads the plate 8 px above and 10 px below the line.
  return { text, font: fontOf(size), size, cx: W / 2, cy: L.plate.y + L.plate.h / 2 - L.k, style: "plate" };
}

export const HOOK: readonly TextSpec[] = [
  hookSpec(HERO.lines[1].source, "ja-JP"),
  hookSpec(MONTAGE[0].lines[0].source, "ko-KR"),
  hookSpec(MONTAGE[1].lines[0].source, "fr-FR"),
  hookSpec(MONTAGE[4].lines[0].source, "de-DE"),
];
export const QUESTION = hookSpec("Can’t read the subtitles?", "en-US", 150);

// ── Formations: where each particle sits when the swarm is at rest ─────────
export interface Formation {
  x: Float32Array;
  y: Float32Array;
  // Formations that move on their own (the galaxy) compute positions per frame.
  live?: (i: number, f: number, out: Float32Array) => void;
}

export const N = 6200;

function prng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Rasterises a drawing and hands out its inked pixels in left-to-right order,
// so particle i of one formation flies to roughly the same place along the
// next one: the swarm moves as a ribbon instead of crossing itself.
function sample(width: number, height: number, ox: number, oy: number, draw: (ctx: CanvasRenderingContext2D) => void, seed: number): Formation {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("2D canvas unavailable");
  draw(ctx);
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const points: number[] = [];
  const random = prng(seed);
  for (let py = 0; py < canvas.height; py += 2) {
    for (let px = 0; px < canvas.width; px += 2) {
      if (data[(py * canvas.width + px) * 4 + 3] > 110) points.push(px + random() * 2, py + random() * 2);
    }
  }
  const count = points.length / 2;
  const order = Array.from({ length: count }, (_, i) => i).sort((a, b) => points[a * 2] - points[b * 2]);
  const x = new Float32Array(N);
  const y = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const pick = order[Math.min(count - 1, Math.floor(((i + random()) / N) * count))];
    x[i] = ox + points[pick * 2];
    y[i] = oy + points[pick * 2 + 1];
  }
  return { x, y };
}

function textFormation(spec: TextSpec, seed: number): Formation {
  const width = measure(spec.text, spec.font) + 40;
  const height = spec.size * 1.9;
  return sample(width, height, spec.cx - width / 2, spec.cy - height / 2, (ctx) => {
    ctx.font = spec.font;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fff";
    ctx.fillText(spec.text, width / 2, height / 2);
  }, seed);
}

// The finished app icon in the middle of the frame, as an outline drawing.
export const ICON_RECT: Rect = { x: W / 2 - 125 * L.u, y: H / 2 - 125 * L.u, w: 250 * L.u, h: 250 * L.u };

function iconFormation(seed: number): Formation {
  const size = ICON_RECT.w;
  const local: Rect = { x: 0, y: 0, w: size, h: size };
  const s = size / 128;
  const made = sample(size, size, ICON_RECT.x, ICON_RECT.y, (ctx) => {
    const round = (r: Rect, radius: number) => {
      ctx.beginPath();
      ctx.roundRect(r.x, r.y, r.w, r.h, radius);
    };
    ctx.strokeStyle = "#fff";
    ctx.fillStyle = "#fff";
    ctx.lineWidth = 5 * s;
    round(iconPart(local, ICON.tile), ICON.tile.r * s);
    ctx.stroke();
    round(iconPart(local, ICON.back), ICON.back.r * s);
    ctx.fill();
    round(iconPart(local, ICON.front), ICON.front.r * s);
    ctx.fill();
  }, seed);
  // The swarm lives under the pulled-back camera: place the icon so that it
  // lands on the middle of the frame as seen through that lens.
  for (let i = 0; i < N; i++) {
    const [wx, wy] = unproject(WIDE, made.x[i], made.y[i]);
    made.x[i] = wx;
    made.y[i] = wy;
  }
  return made;
}

// Everything the app has read, held inside the screen: a slow spiral that
// swells on the beat and stops at the edge of the frame.
function galaxy(seed: number): Formation {
  const random = prng(seed);
  const radius = new Float32Array(N);
  const angle = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    radius[i] = Math.sqrt(random()) * 0.96 + 0.04;
    angle[i] = Math.floor(random() * 3) * ((Math.PI * 2) / 3) + (random() - 0.5) * 1.5;
  }
  const live = (i: number, f: number, out: Float32Array) => {
    let swell = 0;
    for (const at of F.reel) {
      const t = f - at;
      if (t >= 0 && t < 40) swell += 0.42 * Math.exp(-t / 9) * Math.min(1, t / 2.5);
    }
    const r = radius[i] * (1 + swell);
    const a = angle[i] + radius[i] * 3.4 - f * 0.011 * (1.5 - radius[i] * 0.7);
    out[0] = Math.max(26, Math.min(W - 26, W / 2 + Math.cos(a) * r * 820));
    out[1] = Math.max(26, Math.min(H - 26, H / 2 + Math.sin(a) * r * 450));
  };
  return { x: new Float32Array(N), y: new Float32Array(N), live };
}

// Where the sparks go after the icon lands: outwards, and out of sight.
function burst(seed: number): Formation {
  const random = prng(seed);
  const x = new Float32Array(N);
  const y = new Float32Array(N);
  const [cx, cy] = unproject(WIDE, W / 2, H / 2);
  for (let i = 0; i < N; i++) {
    const a = random() * Math.PI * 2;
    const d = (260 + random() * 900) / WIDE.s;
    x[i] = a;
    y[i] = d;
  }
  // The field keeps turning slowly behind the name.
  const live = (i: number, f: number, out: Float32Array) => {
    const a = x[i] + (f - F.logo) * 0.0011;
    out[0] = cx + Math.cos(a) * y[i];
    out[1] = cy + Math.sin(a) * y[i] * 0.8;
  };
  return { x, y, live };
}

// ── Keys: the swarm rests on a formation, then flies to the next ───────────
export interface Key {
  form: Formation;
  arrive: number;
  depart: number;
  // Left-to-right spread of landing and leaving, in frames, and random spread.
  arrSweep?: number;
  arrJit?: number;
  depSweep?: number;
  depJit?: number;
  ease?: "in" | "inOut" | "out";
  // Sideways bow of the flight as a share of its length, and loose scatter in px.
  arc?: number;
  turb?: number;
  // Brightness while resting; text formations rest dark under the real text.
  rest?: number;
  fade?: boolean;
  // Share of the points that stay lit after a fade, as a quiet field of stars.
  keep?: number;
  text?: TextSpec;
}

export interface Group {
  keys: Key[];
  seed: number;
  color: string;
}

function build(): { groups: Group[]; texts: { spec: TextSpec; key: Key }[] } {
  const shared = (offset: number): Key[] => [
    { form: textFormation(HOOK[0], 11 + offset), arrive: -999, depart: F.slam[1] - 13, depJit: 3, text: HOOK[0] },
    ...[1, 2, 3].map((i): Key => ({
      form: textFormation(HOOK[i], 20 + i + offset),
      arrive: F.slam[i],
      depart: (i < 3 ? F.slam[i + 1] : F.question) - 13,
      arrJit: 3,
      depJit: 3,
      ease: "in",
      arc: 0.2,
      turb: 26,
      text: HOOK[i],
    })),
    { form: textFormation(QUESTION, 31 + offset), arrive: F.question, depart: F.settle - 4, arrJit: 3, depSweep: 14, depJit: 6, ease: "in", arc: 0.2, turb: 26, text: QUESTION },
  ];
  const tail = (offset: number): Key[] => [
    { form: galaxy(71 + offset), arrive: F.statement - 4, depart: F.logo - 34, arrJit: 34, depJit: 8, ease: "inOut", arc: 0.5, turb: 50, rest: 0.85 },
    { form: iconFormation(81 + offset), arrive: F.logo, depart: F.logo + 2, arrJit: 5, depJit: 5, ease: "in", arc: 0.35, turb: 18, rest: 1 },
    { form: burst(91 + offset), arrive: F.logo + 70, depart: 99999, arrJit: 24, ease: "out", arc: 0.15, turb: 30, rest: 0, fade: true, keep: 0.1 },
  ];

  const heroSource = sourceSpec(HERO);
  const sources: Key[] = [
    ...shared(0),
    { form: textFormation(heroSource, 41), arrive: F.settle + 44, depart: F.relay[0] - 8, arrSweep: 16, arrJit: 10, depJit: 3, ease: "inOut", arc: 0.3, turb: 60, text: heroSource },
    ...RELAY.map((scene, i): Key => {
      const spec = sourceSpec(scene);
      const next = i + 1 < F.relay.length ? F.relay[i + 1] - 8 : F.pullback - 2;
      return { form: textFormation(spec, 50 + i), arrive: F.relay[i] + 5, depart: next, arrJit: 3, depJit: i + 1 < F.relay.length ? 3 : 18, ease: "inOut", arc: 0.5, turb: 14, text: spec };
    }),
    ...tail(0),
  ];

  // The second swarm is the translation: it lifts off the subtitle the app
  // has just read, pours into the plate and lands as the words.
  const heroPlate = plateSpec(HERO);
  const plates: Key[] = [
    ...shared(100),
    { form: textFormation(heroSource, 141), arrive: F.settle + 44, depart: F.confirm + 5, arrSweep: 16, arrJit: 10, depSweep: 17, depJit: 5, ease: "inOut", arc: 0.3, turb: 60 },
    { form: textFormation(heroPlate, 142), arrive: F.land, depart: F.relay[0] - 6, arrSweep: 26, arrJit: 6, depJit: 3, ease: "inOut", arc: -0.34, turb: 34, text: heroPlate },
    ...RELAY.map((scene, i): Key => {
      const spec = plateSpec(scene);
      const next = i + 1 < F.relay.length ? F.relay[i + 1] - 5 : F.pullback - 2;
      return { form: textFormation(spec, 150 + i), arrive: F.relay[i] + 8, depart: next, arrJit: 3, depJit: i + 1 < F.relay.length ? 2 : 18, ease: "inOut", arc: -0.5, turb: 14, text: spec };
    }),
    ...tail(100),
  ];

  const texts = [...sources, ...plates.slice(6)].filter((key) => key.text).map((key) => ({ spec: key.text as TextSpec, key }));
  return {
    groups: [
      { keys: sources, seed: 7, color: "236,241,250" },
      { keys: plates, seed: 8, color: "204,192,246" },
    ],
    texts,
  };
}

let built: ReturnType<typeof build> | null = null;
export function swarm(): ReturnType<typeof build> {
  built ??= build();
  return built;
}

const attrs = new Map<number, Float32Array>();
function attributes(seed: number): Float32Array {
  let a = attrs.get(seed);
  if (!a) {
    const random = prng(seed * 7919);
    a = new Float32Array(N * 5);
    for (let i = 0; i < a.length; i++) a[i] = random();
    attrs.set(seed, a);
  }
  return a;
}

const EASE = {
  in: (t: number) => t * t * t,
  out: (t: number) => 1 - (1 - t) ** 3,
  inOut: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
};

const from = new Float32Array(2);
const to = new Float32Array(2);

function place(form: Formation, i: number, f: number, out: Float32Array): void {
  if (form.live) form.live(i, f, out);
  else {
    out[0] = form.x[i];
    out[1] = form.y[i];
  }
}

// Particle i of a group at frame f: out = [x, y, brightness], in world pixels.
export function particle(group: Group, i: number, f: number, out: Float32Array): void {
  const { keys, seed } = group;
  const a = attributes(seed);
  const rank = i / (N - 1);
  const r1 = a[i * 5];
  const r2 = a[i * 5 + 1];
  const r3 = a[i * 5 + 2];
  const r4 = a[i * 5 + 3];
  const r5 = a[i * 5 + 4];

  let k = -1;
  let t0 = 0;
  for (let j = 0; j < keys.length - 1; j++) {
    const start = keys[j].depart + (keys[j].depSweep ?? 0) * rank + (keys[j].depJit ?? 0) * r1;
    if (f >= start) {
      k = j;
      t0 = start;
    } else break;
  }
  if (k < 0) {
    place(keys[0].form, i, f, out);
    out[2] = keys[0].rest ?? 0;
    return;
  }
  const a0 = keys[k];
  const b = keys[k + 1];
  const t1 = Math.max(t0 + 3, b.arrive - (b.arrSweep ?? 0) * (1 - rank) - (b.arrJit ?? 0) * r2);
  if (f >= t1) {
    place(b.form, i, f, out);
    // A glint as each point lands, then it rests.
    const since = f - t1;
    const rest = b.rest ?? 0;
    const twinkle = rest > 0 ? 0.72 + 0.28 * Math.sin(f * 0.21 + r4 * 40) : 1;
    const kept = b.keep && r5 < b.keep ? 0.3 + 0.25 * Math.sin(f * 0.07 + r4 * 40) : 0;
    out[2] = b.fade ? kept : Math.max(rest * twinkle, since < 9 ? 1 - since / 9 : 0);
    return;
  }
  const p = (f - t0) / (t1 - t0);
  const e = EASE[b.ease ?? "inOut"](p);
  place(a0.form, i, f, from);
  place(b.form, i, f, to);
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const bow = Math.sin(Math.PI * e);
  const arc = (b.arc ?? 0) * (0.35 + 1.3 * r3) * bow;
  const turb = (b.turb ?? 0) * bow;
  out[0] = from[0] + dx * e - dy * arc + Math.sin(r4 * 50 + p * 5.5) * turb;
  out[1] = from[1] + dy * e + dx * arc * 0.35 + Math.cos(r5 * 50 + p * 4.5) * turb;
  const rise = Math.max(a0.rest ?? 0, Math.min(1, p * 9));
  const kept = b.keep && r5 < b.keep ? 0.3 + 0.25 * Math.sin(f * 0.07 + r4 * 40) : 0;
  out[2] = b.fade ? Math.max(rise * (1 - p) ** 1.6, kept * p) : rise;
}
