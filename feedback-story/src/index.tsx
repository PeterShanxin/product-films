import React from "react";
import { Composition, registerRoot, Still } from "remotion";
import { timelines, type Version } from "./clock";
import { Covers } from "./Cover";
import { Film } from "./Film";
import { FPS, H, W } from "./theme";

const VERSIONS: Version[] = ["A", "B", "C"];

const Root: React.FC = () => (
  <>
    {VERSIONS.map((v) => (
      <React.Fragment key={v}>
        <Composition id={`Story${v}`} component={Film} defaultProps={{ version: v }} width={W} height={H} fps={FPS} durationInFrames={Math.round(timelines[v].seconds * FPS)} />
        <Composition id={`Story${v}Silent`} component={Film} defaultProps={{ version: v, silent: true }} width={W} height={H} fps={FPS} durationInFrames={Math.round(timelines[v].seconds * FPS)} />
      </React.Fragment>
    ))}
    {Covers.map(({ id, component, width = 1080, height = 1440 }) => (
      <Still key={id} id={id} component={component} width={width} height={height} />
    ))}
  </>
);

registerRoot(Root);
