import React, { useLayoutEffect, useRef } from "react";
import { type Camera } from "./camera";
import { H, W } from "./clock";
import { N, particle, swarm, type Key, type TextSpec } from "./particles";

const now = new Float32Array(3);
const before = new Float32Array(3);
const LEVELS = 5;

// The swarm, drawn as short streaks from where each point was a shutter ago
// to where it is now: fast points smear, resting points are dots.
function drawSwarm(ctx: CanvasRenderingContext2D, f: number, cam: Camera): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.globalCompositeOperation = "lighter";
  ctx.lineCap = "round";
  const ox = W / 2 - cam.x * cam.s;
  const oy = H / 2 - cam.y * cam.s;
  const width = Math.max(1.55, 2.1 * cam.s);
  for (const group of swarm().groups) {
    const paths = Array.from({ length: LEVELS }, () => new Path2D());
    for (let i = 0; i < N; i++) {
      particle(group, i, f, now);
      if (now[2] <= 0.02) continue;
      particle(group, i, f - 0.7, before);
      const x = ox + now[0] * cam.s;
      const y = oy + now[1] * cam.s;
      if (x < -60 || x > W + 60 || y < -60 || y > H + 60) continue;
      const level = Math.min(LEVELS - 1, Math.floor(now[2] * LEVELS));
      const px = ox + before[0] * cam.s;
      const py = oy + before[1] * cam.s;
      paths[level].moveTo(px, py);
      paths[level].lineTo(Math.abs(px - x) + Math.abs(py - y) < 0.3 ? x + 0.3 : x, y);
    }
    ctx.lineWidth = width;
    paths.forEach((path, level) => {
      ctx.strokeStyle = `rgba(${group.color},${((level + 1) / LEVELS) * 0.95})`;
      ctx.stroke(path);
    });
  }
}

// How much of a line the swarm has handed over to the real text: the part of
// its width that shows, and its opacity.
function shown(key: Key, f: number): { from: number; to: number; alpha: number } {
  let from = 0;
  let to = 1;
  let alpha = 1;
  if (key.arrSweep) to = Math.max(0, Math.min(1, (f - (key.arrive - key.arrSweep)) / key.arrSweep));
  else alpha = Math.max(0, Math.min(1, (f - (key.arrive - 2)) / 3));
  if (key.depSweep) from = Math.max(0, Math.min(1, (f - key.depart) / key.depSweep));
  else alpha *= 1 - Math.max(0, Math.min(1, (f - key.depart) / 3));
  return { from, to, alpha };
}

function drawText(ctx: CanvasRenderingContext2D, spec: TextSpec, part: { from: number; to: number; alpha: number }): void {
  if (part.alpha <= 0 || part.to <= part.from) return;
  ctx.save();
  ctx.font = spec.font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const width = ctx.measureText(spec.text).width;
  const left = spec.cx - width / 2 - 60;
  ctx.beginPath();
  ctx.rect(left + (width + 120) * part.from, spec.cy - spec.size * 1.5, (width + 120) * (part.to - part.from), spec.size * 3);
  ctx.clip();
  ctx.globalAlpha = part.alpha;
  if (spec.style === "hook") {
    ctx.shadowColor = "rgba(170,190,255,0.5)";
    ctx.shadowBlur = 46;
    ctx.fillStyle = "#f3f5fa";
    ctx.fillText(spec.text, spec.cx, spec.cy);
  } else if (spec.style === "source") {
    // A subtitle burned into the picture: white with a soft dark edge.
    ctx.shadowColor = "rgba(0,0,0,0.9)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = "#ffffff";
    ctx.fillText(spec.text, spec.cx, spec.cy);
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 0;
    ctx.fillText(spec.text, spec.cx, spec.cy);
  } else {
    ctx.fillStyle = "#ffffff";
    ctx.fillText(spec.text, spec.cx, spec.cy);
  }
  ctx.restore();
}

function drawTexts(ctx: CanvasRenderingContext2D, f: number, cam: Camera, fade: number): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  if (fade <= 0) return;
  ctx.setTransform(cam.s, 0, 0, cam.s, W / 2 - cam.x * cam.s, H / 2 - cam.y * cam.s);
  for (const { spec, key } of swarm().texts) {
    if (f < key.arrive - (key.arrSweep ?? 2) - 1 || f > key.depart + (key.depSweep ?? 3) + 1) continue;
    const part = shown(key, f);
    drawText(ctx, spec, { ...part, alpha: part.alpha * fade });
  }
}

const layer: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: W, height: H };

// Real text, drawn on a canvas so it sits on exactly the pixels the swarm was
// sampled from.
export const Texts: React.FC<{ f: number; cam: Camera; fade: number }> = ({ f, cam, fade }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (ctx) drawTexts(ctx, f, cam, fade);
  });
  return <canvas ref={ref} width={W} height={H} style={layer} />;
};

export const Swarm: React.FC<{ f: number; cam: Camera }> = ({ f, cam }) => {
  const sharp = useRef<HTMLCanvasElement>(null);
  const glow = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = sharp.current?.getContext("2d");
    const halo = glow.current?.getContext("2d");
    if (!ctx || !halo || !sharp.current) return;
    drawSwarm(ctx, f, cam);
    halo.clearRect(0, 0, W, H);
    halo.drawImage(sharp.current, 0, 0);
  });
  return (
    <>
      <canvas ref={glow} width={W} height={H} style={{ ...layer, filter: "blur(9px)", opacity: 0.85, mixBlendMode: "screen" }} />
      <canvas ref={sharp} width={W} height={H} style={{ ...layer, mixBlendMode: "screen" }} />
    </>
  );
};
