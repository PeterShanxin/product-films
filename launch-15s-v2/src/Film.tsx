import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Freeze, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { OVERSCAN } from "../../launch-15s/src/film/Footage";
import { ease, tween } from "../../launch-15s/src/film/motion";
import { LayerLabel, Statement } from "../../launch-15s/src/film/Payoff";
import { C, T, layout, mixRect, type Layout } from "./film/base";
import { camera, cameraSpeed, project, worldTransform, PERSPECTIVE } from "./film/camera";
import { Capture } from "./film/Capture";
import { Hint } from "./film/Hint";
import { Island } from "./film/Island";
import { BrandText, Logo, morphAt, tileAt } from "./film/Logo";
import { Pane, RecognizedText, Shaft, cues, exploded, pulse, separation } from "./film/Payoff";
import { Plate } from "./film/Plate";
import { Worlds, travel } from "./film/Worlds";
import { sp } from "../../launch-15s/src/film/motion";

const Z_OCR = 320;
const Z_PLATE = 640;

const Layer: React.FC<{ z: number; children: React.ReactNode }> = ({ z, children }) => (
  <div style={{ position: "absolute", inset: 0, transform: `translateZ(${z}px)`, transformStyle: "preserve-3d" }}>{children}</div>
);

// Everything that moves, drawn for one instant f (which may fall between frames).
const Picture: React.FC<{ L: Layout }> = ({ L }) => {
  const f = useCurrentFrame();
  const { u } = L;
  const cam = camera(f, L);
  const apart = separation(f);
  const zOcr = sp(f, T.payoff.start + 8, { damping: 15, stiffness: 84 }) * apart * Z_OCR * u;
  const zPlate = sp(f, T.payoff.start + 16, { damping: 15, stiffness: 84 }) * apart * Z_PLATE * u;
  const open = exploded(f);
  const morph = morphAt(f);

  // The footage is cropped to the screen for the exploded view, then to the icon's tile.
  const crop = tween(f, [T.payoff.start + 6, T.payoff.start + 40], [0, 1], ease.inOut);
  const over = { x: (-OVERSCAN / 2) * L.W, y: (-OVERSCAN / 2) * L.H, w: (1 + OVERSCAN) * L.W, h: (1 + OVERSCAN) * L.H };
  const frame = { x: 0, y: 0, w: L.W, h: L.H };
  const tile = tileAt(f, L);
  const clip = f < T.payoff.start + 6 ? null : f < T.brand.morph ? mixRect(over, frame, crop) : tile.rect;
  const clipRadius = f < T.brand.morph ? 22 * u * crop : tile.radius;

  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: L.W,
          height: L.H,
          transformOrigin: "0 0",
          transform: worldTransform(cam, L),
          transformStyle: "preserve-3d",
        }}
      >
        <Layer z={0}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 22 * u,
              boxShadow: `0 ${50 * u}px ${140 * u}px rgba(0,0,0,${0.7 * open}), 0 0 ${120 * u}px rgba(190,210,255,${0.25 * open * pulse(f, cues.screen)})`,
            }}
          />
          {morph < 1 ? (
            // A flat stage of its own, so worlds stack in flight order instead of intersecting.
            <div
              style={{
                position: "absolute",
                inset: 0,
                perspective: PERSPECTIVE * u,
                perspectiveOrigin: `${L.W / 2}px ${L.box.y + L.box.h / 2}px`,
              }}
            >
              <Worlds f={f} L={L} clip={clip} clipRadius={clipRadius} text={1 - tween(morph, [0, 0.14], [0, 1])} />
            </div>
          ) : null}
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 22 * u,
              border: `${2 * u}px solid rgba(255,255,255,${open * (0.2 + 0.5 * pulse(f, cues.screen))})`,
              boxSizing: "border-box",
            }}
          />
          <Shaft f={f} L={L} depth={zOcr} />
        </Layer>
        <Layer z={zOcr}>
          <Pane f={f} L={L} cue={cues.ocr} />
          <RecognizedText f={f} L={L} />
          {f < T.brand.morph ? <Capture f={f} L={L} lit={open * (0.35 + 0.65 * pulse(f, cues.ocr))} /> : null}
          <Island f={f} L={L} />
        </Layer>
        <Layer z={zPlate}>
          <Pane f={f} L={L} cue={cues.translate} />
          <Plate f={f} L={L} lit={open * (0.4 + 0.6 * pulse(f, cues.translate))} fade={f < T.brand.morph ? 0 : 1} />
        </Layer>
        <Layer z={0}>
          <Logo f={f} L={L} />
        </Layer>
      </div>

      <LayerLabel f={f} L={L} start={cues.screen} text="Your screen" at={project(cam, L, 0, 0, 0)} />
      <LayerLabel f={f} L={L} start={cues.ocr} text="On-device OCR" at={project(cam, L, L.box.x, L.box.y - 8 * u, zOcr)} />
      <LayerLabel f={f} L={L} start={cues.translate} text="Local AI translation" at={project(cam, L, 0, 0, zPlate)} />
      <Hint f={f} L={L} />
      <Statement f={f} L={L} />
      <BrandText f={f} L={L} />
    </AbsoluteFill>
  );
};

// Samples the picture across the shutter interval, so fast moves smear the way
// a film camera records them. At rest it draws one sample.
const Shutter: React.FC<{ samples: number; angle: number; children: React.ReactNode }> = ({ samples, angle, children }) => {
  const f = useCurrentFrame();
  if (samples <= 1) return <>{children}</>;
  return (
    <AbsoluteFill>
      {Array.from({ length: samples }, (_, i) => (
        <AbsoluteFill key={i} style={{ opacity: 1 / (i + 1) }}>
          <Freeze frame={f + (((i + 0.5) / samples - 0.5) * angle) / 360}>{children}</Freeze>
        </AbsoluteFill>
      ))}
    </AbsoluteFill>
  );
};

function speedAt(f: number, L: Layout): number {
  const dive = Math.abs(travel(f + 0.5) - travel(f - 0.5)) * 7;
  const fold = Math.abs(morphAt(f + 0.5) - morphAt(f - 0.5)) * 12;
  const part = Math.abs(separation(f + 0.5) - separation(f - 0.5)) * 6;
  return cameraSpeed(f, L) + dive + fold + part;
}

export const LaunchFilmV2: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const L = useMemo(() => layout(width, height), [width, height]);
  const speed = speedAt(f, L);
  const samples = speed < 0.03 ? 1 : Math.min(16, 4 + Math.ceil(speed * 14));

  const cutFlash = T.montage.cuts.reduce((acc, cut) => acc + (f >= cut ? 0.07 * Math.exp(-(f - cut) / 3) : 0), 0);
  const flash =
    (f >= T.payoff.start ? 0.24 * (1 - tween(f, [T.payoff.start, T.payoff.start + 12], [0, 1], ease.out)) : 0) +
    (f >= T.brand.hit ? 0.06 * (1 - tween(f, [T.brand.hit, T.brand.hit + 10], [0, 1], ease.out)) : 0) +
    (f < T.payoff.start ? cutFlash : 0);

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Shutter samples={samples} angle={200}>
        <Picture L={L} />
      </Shutter>
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.42) 100%)",
          pointerEvents: "none",
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile(`scenes/grain-${f % 6}.png`)})`,
          backgroundSize: `${512 * L.u}px ${512 * L.u}px`,
          mixBlendMode: "overlay",
          opacity: 0.09,
        }}
      />
      {flash > 0.002 ? <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} /> : null}
      <Audio src={staticFile("audio/soundtrack.wav")} />
    </AbsoluteFill>
  );
};
