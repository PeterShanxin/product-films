import timelineA from "./generated/timeline.A.json";
import timelineB from "./generated/timeline.B.json";
import timelineC from "./generated/timeline.C.json";

export type Version = "A" | "B" | "C";
export type Caption = { text: string; start: number; end: number };
export type Line = {
  id: string; role: "A" | "B" | "screen"; text: string; file?: string;
  start: number; end: number; captions: Caption[];
  /** B (the cat): loudness 0–1 at 30 per second, for the mouth. */
  env?: number[];
};
export type Timeline = {
  version: Version; bpm: number; seconds: number;
  sections: { id: string; start: number; end: number }[];
  lines: Line[];
  cues: Record<string, number>;
  prTicks: number[]; prSplit: number;
};

export const timelines: Record<Version, Timeline> = {
  A: timelineA as Timeline,
  B: timelineB as Timeline,
  C: timelineC as Timeline,
};

export const section = (tl: Timeline, id: string) => {
  const s = tl.sections.find((x) => x.id === id);
  if (!s) throw new Error(`no section ${id}`);
  return s;
};
export const line = (tl: Timeline, id: string) => tl.lines.find((l) => l.id === id);
/** Caption chunk times of a spoken line, for picture beats tied to words. */
export const words = (tl: Timeline, id: string) => line(tl, id)?.captions ?? [];
