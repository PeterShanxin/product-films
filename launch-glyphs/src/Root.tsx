import React from "react";
import { Composition } from "remotion";
import { F, FPS, H, W } from "./clock";
import { LaunchGlyphs } from "./Film";

export const Root: React.FC = () => (
  <Composition id="LaunchGlyphs" component={LaunchGlyphs} durationInFrames={F.end} fps={FPS} width={W} height={H} />
);