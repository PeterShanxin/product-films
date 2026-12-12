import React from "react";
import { Composition, Still } from "remotion";
import { F, FPS, H, W } from "./clock";
import { Cover, COVERS } from "./Cover";
import { LaunchGlyphs } from "./Film";

export const Root: React.FC = () => (
  <>
    <Composition id="LaunchGlyphs" component={LaunchGlyphs} durationInFrames={F.end} fps={FPS} width={W} height={H} />
    {COVERS.map(({ id, props, width, height }) => (
      <Still key={id} id={id} component={Cover} defaultProps={props} width={width} height={height} />
    ))}
  </>
);
