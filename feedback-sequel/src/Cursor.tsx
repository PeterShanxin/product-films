import React from "react";

/** The overlay is drawn at 2× the app's CSS pixels. */
export const Z = 2;

export const Cursor: React.FC<{ x: number; y: number; pressed?: number }> = ({ x, y, pressed = 0 }) => (
  <svg width={46} height={60} viewBox="0 0 23 30" style={{ position: "absolute", left: x - 3, top: y - 2, transform: `scale(${1 - 0.12 * pressed})`, transformOrigin: "3px 2px", filter: "drop-shadow(0 3px 6px rgba(0,0,0,0.5))" }}>
    <path d="M2 2 L2 24 L8 18.5 L12 27 L15.5 25.5 L11.6 17 L19.5 17 Z" fill="#fff" stroke="#111" strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);
