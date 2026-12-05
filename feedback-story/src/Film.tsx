import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { timelines, type Timeline, type Version } from "./clock";
import { Backdrop } from "./Backdrop";
import { Captions } from "./Captions";
import { Finale } from "./Finale";
import { Hook } from "./Hook";
import { Feedback } from "./Feedback";
import { Screen } from "./Screen";
import { Sprint } from "./Sprint";
import { C, FontGate, FPS } from "./theme";

export type FilmProps = { version: Version; silent?: boolean };

export const TimelineContext = React.createContext<Timeline>(timelines.A);

/** The whole film is one canvas; each part decides from the clock when it is on screen. */
export const Film: React.FC<FilmProps> = ({ version, silent }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const tl = timelines[version];
  return (
    <TimelineContext.Provider value={tl}>
      <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
        <FontGate>
          <Backdrop t={t} tl={tl} />
          <Glow t={t} tl={tl} />
          <Screen t={t} tl={tl} />
          <Hook t={t} tl={tl} />
          <Feedback t={t} tl={tl} />
          <Sprint t={t} tl={tl} />
          <Finale t={t} tl={tl} />
          <Captions t={t} tl={tl} />
        </FontGate>
        {!silent && <Html5Audio src={staticFile(`audio/mix.${version}.wav`)} pauseWhenBuffering />}
      </AbsoluteFill>
    </TimelineContext.Provider>
  );
};

/** Narration only, for checking a version's voice timing without the mix. */
export const VoiceTrack: React.FC<{ tl: Timeline }> = ({ tl }) => (
  <>
    {tl.lines.filter((l) => l.file).map((l) => (
      <Sequence key={l.id} from={Math.round(l.start * FPS)}>
        <Html5Audio src={staticFile(l.file!)} />
      </Sequence>
    ))}
  </>
);

/** A soft light behind the subject; cooler on GitHub, warmer at the thanks. */
const Glow: React.FC<{ t: number; tl: Timeline }> = ({ t, tl }) => {
  const c = tl.cues;
  const warm = Math.min(1, Math.max(0, (t - c.thanks) / 1.5));
  const y = t < c.notify ? 760 : t < c.demoIn ? 720 : 820;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(900px 900px at 540px ${y}px, rgba(${Math.round(150 + 80 * warm)}, ${Math.round(160 + 40 * warm)}, ${Math.round(220 - 60 * warm)}, 0.13), transparent 70%)`,
      }}
    />
  );
};
