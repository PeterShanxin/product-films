import React from "react";
import { Composition } from "remotion";
import { LaunchFilmV2 } from "./Film";
import { T } from "./film/base";

export const Root: React.FC = () => (
  <Composition id="LaunchFilmV2" component={LaunchFilmV2} durationInFrames={T.duration} fps={T.fps} width={1920} height={1080} />
);
