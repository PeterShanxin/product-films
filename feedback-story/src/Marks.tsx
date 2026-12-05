import React from "react";
import { C } from "./theme";

/** Meowcal Sub's layered-card mark (docs/assets/mark.svg). */
export const Mark: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 128 128">
    <rect x="42" y="46" width="64" height="48" rx="11" fill={C.lavender} />
    <rect x="22" y="30" width="72" height="50" rx="11" fill={C.markInk} stroke={C.ivory} strokeWidth="5" />
    <path d="M38.5 47.5h38M38.5 60.5h23" stroke={C.ivory} strokeWidth="5" strokeLinecap="round" />
  </svg>
);

/** The app icon (docs/assets/logo.svg): the same mark on its rounded tile. `tile` grows the tile
 *  out from behind the mark (0 → none, 1 → full size). */
export const AppIcon: React.FC<{ size: number; tile: number }> = ({ size, tile }) => {
  const k = 0.55 + 0.45 * tile;
  return (
    <svg width={size} height={size} viewBox="0 0 128 128" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="app-tile" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#292a35" />
          <stop offset="1" stopColor="#15161d" />
        </linearGradient>
        <linearGradient id="app-translation" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#d2c8f5" />
          <stop offset="1" stopColor="#a393d0" />
        </linearGradient>
      </defs>
      {tile > 0 && (
        <rect
          x={64 - 60 * k} y={64 - 60 * k} width={120 * k} height={120 * k} rx={28 * k} fill="url(#app-tile)"
          stroke="rgba(255,255,255,0.08)" strokeWidth={1} opacity={Math.min(1, tile * 1.6)}
        />
      )}
      <rect x="42" y="46" width="64" height="48" rx="11" fill="url(#app-translation)" />
      <rect x="22" y="30" width="72" height="50" rx="11" fill="#20212a" stroke="#f6f5fa" strokeWidth="5" />
      <rect x="36" y="45" width="43" height="5" rx="2.5" fill="#f6f5fa" />
      <rect x="36" y="58" width="28" height="5" rx="2.5" fill="#f6f5fa" />
    </svg>
  );
};

/** A five-point star, outlined or filled, in a 24-unit box. */
export const starPath = (() => {
  const points: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 10.5 : 4.6;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    points.push(`${(12 + r * Math.cos(a)).toFixed(2)} ${(12.6 + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${points.join(" L")} Z`;
})();
export const Star: React.FC<{ size: number; filled?: boolean; color?: string; stroke?: number }> = ({
  size, filled = false, color = C.ghText, stroke = 1.8,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ overflow: "visible" }}>
    <path d={starPath} fill={filled ? color : "none"} stroke={color} strokeWidth={stroke} strokeLinejoin="round" />
  </svg>
);

export const MergeIcon: React.FC<{ size: number; color?: string }> = ({ size, color = C.merged }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round">
    <circle cx="6" cy="5" r="2.4" />
    <circle cx="6" cy="19" r="2.4" />
    <circle cx="18" cy="14" r="2.4" />
    <path d="M6 7.4v9.2M6 9c0 3.5 3 5 9.6 5" />
  </svg>
);

export const EyeIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={C.ghMuted} strokeWidth="2">
    <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

export const ForkIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={C.ghMuted} strokeWidth="2" strokeLinecap="round">
    <circle cx="6" cy="5" r="2.3" />
    <circle cx="18" cy="5" r="2.3" />
    <circle cx="12" cy="19" r="2.3" />
    <path d="M6 7.3v1.2a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V7.3M12 11.5v5.2" />
  </svg>
);

export const RepoIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={C.ghMuted} strokeWidth="2" strokeLinejoin="round">
    <path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H20v16H7.5A2.5 2.5 0 0 0 5 20.5v-16Z" />
    <path d="M5 20.5A2.5 2.5 0 0 0 7.5 23H20v-5" />
  </svg>
);

export const IssueIcon: React.FC<{ size: number; color: string; closed?: boolean }> = ({ size, color, closed }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round">
    <circle cx="12" cy="12" r="9" />
    {closed ? <path d="m8 12.3 2.8 2.8L16.3 9.6" /> : <circle cx="12" cy="12" r="1.4" fill={color} />}
  </svg>
);

/** Windows 11 standard arrow, tip at (0, 0), drawn for a 32 px cursor. */
export const Cursor: React.FC<{ x: number; y: number; scale?: number; pressed?: number }> = ({ x, y, scale = 1, pressed = 0 }) => (
  <svg
    width={32} height={32} viewBox="0 0 32 32"
    style={{ position: "absolute", left: x, top: y, transformOrigin: "0 0", transform: `scale(${scale * (1 - 0.1 * pressed)})`, overflow: "visible", filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.5))" }}
  >
    <path d="M1 1 L1 24.5 L6.6 19.2 L10.4 28 L14.2 26.4 L10.5 17.8 L18.2 17.8 Z" fill="#fff" stroke="#000" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

export const Channels = [
  {
    name: "Windows",
    icon: (
      <svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor">
        <rect x="2" y="2" width="9.5" height="9.5" /><rect x="12.5" y="2" width="9.5" height="9.5" />
        <rect x="2" y="12.5" width="9.5" height="9.5" /><rect x="12.5" y="12.5" width="9.5" height="9.5" />
      </svg>
    ),
  },
  {
    name: "GitHub",
    icon: (
      <svg width="36" height="36" viewBox="0 0 16 16" fill="currentColor">
        <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
      </svg>
    ),
  },
  {
    name: "Microsoft Store",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
        <path d="M8 8V6.5a4 4 0 0 1 8 0V8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <rect x="3" y="8" width="18" height="13.5" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
        {[[8.3, 11.3], [12.3, 11.3], [8.3, 15.3], [12.3, 15.3]].map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="3.4" height="3.4" fill="currentColor" />
        ))}
      </svg>
    ),
  },
];
