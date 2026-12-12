import { ease, tween } from "../../launch-15s/src/film/motion";
import { layout } from "../../launch-15s-v2/src/film/base";
import { F, H, W } from "./clock";

export const L = layout(W, H);

export interface Camera {
  // Zoom, and the world point that sits at the centre of the frame.
  s: number;
  x: number;
  y: number;
}

// A hit: the lens jumps in on the beat's frame and relaxes.
function punch(f: number, at: number, amount: number, frames = 16): number {
  const t = f - at;
  return t < 0 || t > frames ? 0 : amount * (1 - t / frames) ** 3;
}

// The pulled-back view that shows the whole screen as a laptop.
export const WIDE: Camera = { s: 0.46, x: W / 2, y: 720 };

export function cameraAt(f: number): Camera {
  const pair = L.pairCenter;
  let s = 1 + 0.0005 * Math.min(f, F.settle);
  let x = W / 2;
  let y = H / 2;
  for (const at of F.slam) s += punch(f, at, 0.07);
  s += punch(f, F.question, 0.09, 22);
  // Back to the true frame while the line settles onto the screen.
  s -= 0.0005 * F.settle * tween(f, [F.settle - 10, F.settle + 40], [0, 1]);

  // Lean in on the capture frame while it reads and the words flow down.
  const lean = tween(f, [F.confirm, F.confirm + 34], [0, 1], ease.outSoft) - 0.55 * tween(f, [F.land + 6, F.land + 50], [0, 1]);
  s += 0.3 * lean + punch(f, F.land, 0.05, 20);
  x += (pair.x - W / 2) * lean;
  y += (pair.y + 20 * L.u - H / 2) * Math.min(1, lean * 1.6);
  for (const at of F.relay) s += punch(f, at, 0.035, 12);

  const out = tween(f, [F.pullback, F.pullback + 54], [0, 1], ease.inOut);
  s = s + (WIDE.s - s) * out;
  x = x + (WIDE.x - x) * out;
  y = y + (WIDE.y - y) * out;
  for (const at of F.reel) s += punch(f, at, 0.012, 14) * out;
  return { s, x, y };
}

export function project(cam: Camera, wx: number, wy: number): [number, number] {
  return [W / 2 + (wx - cam.x) * cam.s, H / 2 + (wy - cam.y) * cam.s];
}

export function unproject(cam: Camera, sx: number, sy: number): [number, number] {
  return [cam.x + (sx - W / 2) / cam.s, cam.y + (sy - H / 2) / cam.s];
}

export function cameraCss(cam: Camera): string {
  return `translate(${W / 2 - cam.x * cam.s}px, ${H / 2 - cam.y * cam.s}px) scale(${cam.s})`;
}
