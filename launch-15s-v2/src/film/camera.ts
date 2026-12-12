import { ease, mix, shake, sp, tween } from "../../../launch-15s/src/film/motion";
import { T, type Layout } from "./base";

export interface Camera {
  // World point placed at the centre of the frame.
  cx: number;
  cy: number;
  scale: number;
  rx: number;
  ry: number;
  rz: number;
  shakeX: number;
  shakeY: number;
}

const MACRO_SCALE = 4.6;
export const PERSPECTIVE = 2600;
const EXPLODED = { scale: 0.39, rx: -12, ry: -26 };
const EXPLODED_PORTRAIT = { scale: 0.6, rx: -12, ry: -16 };

export function camera(f: number, L: Layout): Camera {
  const { W, H, box } = L;
  const text = { x: W / 2, y: box.y + box.h / 2 };
  const home = { x: W / 2, y: H / 2 };

  // Hook: start inside the glyphs, then snap back to the full frame.
  const pull = tween(f, [T.hook.pullbackStart, T.hook.pullbackEnd], [0, 1], ease.out);
  const macroDrift = tween(f, [0, T.hook.pullbackStart], [0, 1], ease.linear);
  let cx = mix(text.x + 60 * L.u - macroDrift * 12 * L.u, home.x, pull);
  let cy = mix(text.y, home.y, pull);
  // Zoom in log space so the pull-back reads as constant speed.
  let scale = Math.exp(mix(Math.log(MACRO_SCALE), 0, pull));
  const rz = mix(-2.5, 0, pull);

  // Magic moment: a slow push onto the subtitle pair, then a creep.
  const push = tween(f, [T.hook.pullbackEnd, T.magic.drop + 100], [0, 1], ease.inOut);
  const creep = tween(f, [T.magic.drop + 100, T.payoff.start], [0, 1], ease.linear);
  cx = mix(cx, L.pairCenter.x, push);
  cy = mix(cy, L.pairCenter.y, push);
  scale *= mix(1, L.pairZoom, push) * (1 + 0.04 * creep);

  // The frame takes each beat of the montage: a small recoil on the cut.
  for (const cut of T.montage.cuts) {
    const t = f - cut;
    if (t >= 0 && t < 12) scale *= 1 + 0.022 * (1 - t / 12) ** 2;
  }

  // Payoff: swing into the exploded view, orbit, then fall back flat.
  const explode = sp(f, T.payoff.start, { damping: 19, stiffness: 78, mass: 1.1 });
  const orbit = tween(f, [T.payoff.start + 30, T.payoff.collapse + 10], [0, 1], ease.linear);
  const flatten = sp(f, T.payoff.collapse, { damping: 24, stiffness: 190 });
  const k = explode * (1 - flatten);
  const view = L.portrait ? EXPLODED_PORTRAIT : EXPLODED;
  const target = { x: W / 2 - (L.portrait ? 170 : 640) * L.u, y: H / 2 + 95 * L.u };

  const [ax, ay] = shake(f, T.magic.drop, 6 * L.u);
  const [bx, by] = shake(f, T.payoff.start, 11 * L.u, 24);
  const [sx, sy] = shake(f, T.payoff.statement, 7 * L.u);
  const [hx, hy] = shake(f, T.brand.hit, 5 * L.u, 14);

  return {
    cx: mix(mix(cx, target.x, explode), home.x, flatten),
    cy: mix(mix(cy, target.y, explode), home.y, flatten),
    scale: mix(mix(scale, view.scale * (1 + 0.07 * orbit), explode), 1, flatten),
    rx: view.rx * k,
    ry: (view.ry - (L.portrait ? 3 : 13) * orbit) * k,
    rz,
    shakeX: ax + bx + sx + hx,
    shakeY: ay + by + sy + hy,
  };
}

// Where a world point on a layer lifted by z lands on screen: the chain
// worldTransform builds, by hand, so labels in screen space can track layers.
export function project(cam: Camera, L: Layout, x: number, y: number, z: number): { x: number; y: number } {
  const rad = Math.PI / 180;
  let X = (x - cam.cx) * cam.scale;
  let Y = (y - cam.cy) * cam.scale;
  let Z = z;
  [X, Y] = [X * Math.cos(cam.rz * rad) - Y * Math.sin(cam.rz * rad), X * Math.sin(cam.rz * rad) + Y * Math.cos(cam.rz * rad)];
  [X, Z] = [X * Math.cos(cam.ry * rad) + Z * Math.sin(cam.ry * rad), -X * Math.sin(cam.ry * rad) + Z * Math.cos(cam.ry * rad)];
  [Y, Z] = [Y * Math.cos(cam.rx * rad) - Z * Math.sin(cam.rx * rad), Y * Math.sin(cam.rx * rad) + Z * Math.cos(cam.rx * rad)];
  const w = 1 - Z / (PERSPECTIVE * L.u);
  return { x: L.W / 2 + cam.shakeX + X / w, y: L.H / 2 + cam.shakeY + Y / w };
}

export function worldTransform(cam: Camera, L: Layout): string {
  return [
    `translate(${L.W / 2 + cam.shakeX}px, ${L.H / 2 + cam.shakeY}px)`,
    `perspective(${PERSPECTIVE * L.u}px)`,
    `rotateX(${cam.rx}deg)`,
    `rotateY(${cam.ry}deg)`,
    `rotateZ(${cam.rz}deg)`,
    `scale(${cam.scale})`,
    `translate(${-cam.cx}px, ${-cam.cy}px)`,
  ].join(" ");
}

// How fast the picture is changing at f, for the shutter: 0 at rest, about 1
// at the fastest moves.
export function cameraSpeed(f: number, L: Layout): number {
  const a = camera(f - 0.5, L);
  const b = camera(f + 0.5, L);
  const zoom = Math.abs(Math.log(b.scale / a.scale));
  const pan = (Math.hypot(b.cx - a.cx, b.cy - a.cy) * a.scale) / L.W;
  const turn = (Math.abs(b.ry - a.ry) + Math.abs(b.rx - a.rx)) / 30;
  return zoom * 8 + pan * 6 + turn;
}
