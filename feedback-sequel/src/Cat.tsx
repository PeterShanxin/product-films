import React from "react";
import { C, bump, reveal } from "./theme";

// The house cat from feedback-story (src/Cat.tsx). Dec 12: option B polish picked by the owner (soft ears, fuller head, top-to-bottom shading, eye glint); same cat, same motion.
export type Line = { id: string; role: string; text: string; start: number; end: number; env?: number[]; captions: { text: string; start: number }[] };

const ENV_RATE = 30;
const level = (env: number[] | undefined, s: number) => {
  if (!env?.length || s < 0) return 0;
  const i = s * ENV_RATE;
  const a = env[Math.min(env.length - 1, Math.floor(i))] ?? 0;
  const b = env[Math.min(env.length - 1, Math.floor(i) + 1)] ?? 0;
  return a + (b - a) * (i - Math.floor(i));
};

export const Cat: React.FC<{ t: number; line: Line; size: number; still?: boolean }> = ({ t, line, size, still }) => {
  const s = t - line.start;
  const open = still ? 0 : Math.min(1, (level(line.env, s + 0.03) * 0.6 + level(line.env, s - 0.02) * 0.4) * 1.25);
  const talking = still ? 0 : Math.min(1, Math.max(0, (level(line.env, s) - 0.12) / 0.3));
  const enter = still ? 1 : reveal(t, line.start - 0.18, line.start + 0.12);
  const pop = still ? 0 : bump(t, line.start - 0.12, 0.45);
  const blink = 1 - 0.85 * bump(t, line.end - 0.12, 0.32);
  const tilt = (open - 0.3) * 5;
  const ink = C.markInk;
  const uid = React.useId().replace(/:/g, "");
  const HEAD = "M15 82 C15 54 39 36 70 36 C101 36 125 54 125 82 C125 109 103 125 70 125 C37 125 15 109 15 82 Z";
  const eye = (cx: number) => (
    <g transform={`translate(${cx} 74) scale(1 ${blink}) translate(${-cx} -74)`}>
      <path d={`M${cx - 8} 73 A8 8 0 0 0 ${cx + 8} 73 Z`} fill={ink} />
      <path d={`M${cx - 10} 72.5 H${cx + 10}`} stroke={ink} strokeWidth={3.4} strokeLinecap="round" />
      <circle cx={cx + 3.2} cy={76.2} r={1.7} fill={C.ivory} opacity={0.9} />
    </g>
  );
  const stroke = (angle: number, i: number) => {
    const k = Math.min(1, Math.max(0, talking * 1.4 - i * 0.18));
    const r0 = 10 + 4 * k;
    const r1 = r0 + 6 + 14 * k;
    const a = (angle * Math.PI) / 180;
    return (
      <path key={angle} d={`M${r0 * Math.cos(a)} ${r0 * Math.sin(a)} L${r1 * Math.cos(a)} ${r1 * Math.sin(a)}`}
        stroke={C.yellow} strokeWidth={5} strokeLinecap="round" opacity={k} />
    );
  };
  return (
    <svg width={size} height={size} viewBox="0 0 140 140"
      style={{
        overflow: "visible", flex: "none", opacity: enter,
        transform: `scale(${(0.55 + 0.45 * enter) * (1 + 0.12 * pop)}) rotate(${tilt}deg)`,
        transformOrigin: "50% 80%", filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.6))",
      }}>
      <defs>
        <linearGradient id={`cg${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c9bdee" /><stop offset="1" stopColor="#a696d6" /></linearGradient>
        <clipPath id={`cc${uid}`}><path d={HEAD} /></clipPath>
      </defs>
      <g fill="#bfb1e6" stroke="#bfb1e6" strokeWidth={5} strokeLinejoin="round"><path d="M28 58 L37 18 L64 40 Z" /><path d="M112 58 L103 18 L76 40 Z" /></g>
      <g fill="#8c7cc4" stroke="#8c7cc4" strokeWidth={3} strokeLinejoin="round"><path d="M38 45 L41 27 L53 38 Z" /><path d="M102 45 L99 27 L87 38 Z" /></g>
      <path d={HEAD} fill={`url(#cg${uid})`} />
      <g clipPath={`url(#cc${uid})`}>
        <ellipse cx="70" cy="132" rx="62" ry="22" fill="#7f6fbb" opacity={0.35} />
        <ellipse cx="52" cy="44" rx="30" ry="9" fill="#fff" opacity={0.16} transform="rotate(-12 52 44)" />
      </g>
      {eye(50)}
      {eye(90)}
      <path d="M66 86 h8 l-4 4 z" fill={ink} strokeLinejoin="round" stroke={ink} strokeWidth={1.5} />
      <ellipse cx="70" cy={97 + 2 * open} rx={5 + 2.5 * open} ry={0.5 + 7.5 * open} fill="#3a2234" opacity={open > 0.06 ? 1 : 0} />
      <path d="M60 92 q5 5.5 10 0 q5 5.5 10 0" fill="none" stroke={ink} strokeWidth={3} strokeLinecap="round" />
      <g stroke="#e6defa" strokeWidth={2.6} strokeLinecap="round" opacity={0.8}>
        <path d="M28 88 L6 84" /><path d="M28 96 L6 100" /><path d="M112 88 L134 84" /><path d="M112 96 L134 100" />
      </g>
      <g transform="translate(16 34)">{[-105, -145, 175].map(stroke)}</g>
    </svg>
  );
};
