import React from "react";
import type { Line } from "./clock";
import { C, bump, reveal } from "./theme";

// The second voice drawn as a small deadpan cat in the mark's lavender: half-shut
// eyes, a mouth that opens with its own (pitched-up) voice, and three short
// "talking" strokes that flick out on each syllable.

const ENV_RATE = 30;
const level = (env: number[] | undefined, s: number) => {
  if (!env?.length || s < 0) return 0;
  const i = s * ENV_RATE;
  const a = env[Math.min(env.length - 1, Math.floor(i))] ?? 0;
  const b = env[Math.min(env.length - 1, Math.floor(i) + 1)] ?? 0;
  return a + (b - a) * (i - Math.floor(i));
};

export const Cat: React.FC<{ t: number; line: Line; size: number }> = ({ t, line, size }) => {
  const s = t - line.start;
  // Mouth follows the voice a frame early (lips lead sound), lightly smoothed.
  const open = Math.min(1, (level(line.env, s + 0.03) * 0.6 + level(line.env, s - 0.02) * 0.4) * 1.25);
  const talking = Math.min(1, Math.max(0, (level(line.env, s) - 0.12) / 0.3));
  const enter = reveal(t, line.start - 0.18, line.start + 0.12);
  const pop = bump(t, line.start - 0.12, 0.45);
  // A slow deadpan blink right after the line lands.
  const blink = 1 - 0.85 * bump(t, line.end - 0.12, 0.32);
  const tilt = (open - 0.3) * 5;
  const ink = C.markInk;
  const eye = (cx: number) => (
    <g transform={`translate(${cx} 74) scale(1 ${blink}) translate(${-cx} -74)`}>
      <path d={`M${cx - 8} 73 A8 8 0 0 0 ${cx + 8} 73 Z`} fill={ink} />
      <path d={`M${cx - 10} 72.5 H${cx + 10}`} stroke={ink} strokeWidth={3.4} strokeLinecap="round" />
    </g>
  );
  const stroke = (angle: number, i: number) => {
    // Each stroke flicks out a little later than the one before.
    const k = Math.min(1, Math.max(0, talking * 1.4 - i * 0.18));
    const r0 = 10 + 4 * k;
    const r1 = r0 + 6 + 14 * k;
    const a = (angle * Math.PI) / 180;
    return (
      <path
        key={angle}
        d={`M${r0 * Math.cos(a)} ${r0 * Math.sin(a)} L${r1 * Math.cos(a)} ${r1 * Math.sin(a)}`}
        stroke={C.yellow} strokeWidth={5} strokeLinecap="round" opacity={k}
      />
    );
  };
  return (
    <svg
      width={size} height={size} viewBox="0 0 140 140"
      style={{
        overflow: "visible", flex: "none",
        opacity: enter,
        transform: `scale(${(0.55 + 0.45 * enter) * (1 + 0.12 * pop)}) rotate(${tilt}deg)`,
        transformOrigin: "50% 80%",
        filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.6))",
      }}
    >
      {/* Ears */}
      <path d="M26 58 L36 14 Q38 10 42 13 L66 38 Z" fill={C.lavender} />
      <path d="M114 58 L104 14 Q102 10 98 13 L74 38 Z" fill={C.lavender} />
      <path d="M36 44 L40 24 L54 38 Z" fill="#8c7cc4" />
      <path d="M104 44 L100 24 L86 38 Z" fill="#8c7cc4" />
      {/* Head */}
      <ellipse cx="70" cy="80" rx="54" ry="45" fill={C.lavender} />
      {eye(50)}
      {eye(90)}
      {/* Nose and mouth: ω closed, a small dark opening when it speaks */}
      <path d="M66 86 h8 l-4 4 z" fill={ink} strokeLinejoin="round" stroke={ink} strokeWidth={1.5} />
      <ellipse cx="70" cy={97 + 2 * open} rx={5 + 2.5 * open} ry={0.5 + 7.5 * open} fill="#3a2234" opacity={open > 0.06 ? 1 : 0} />
      <path d="M60 92 q5 5.5 10 0 q5 5.5 10 0" fill="none" stroke={ink} strokeWidth={3} strokeLinecap="round" />
      {/* Whiskers */}
      <g stroke={C.ivory} strokeWidth={2.4} strokeLinecap="round" opacity={0.75}>
        <path d="M28 88 L6 84" />
        <path d="M28 96 L6 100" />
        <path d="M112 88 L134 84" />
        <path d="M112 96 L134 100" />
      </g>
      {/* Three talking strokes, up and to the left (the caption sits on the right) */}
      <g transform="translate(16 34)">{[-105, -145, 175].map(stroke)}</g>
    </svg>
  );
};
