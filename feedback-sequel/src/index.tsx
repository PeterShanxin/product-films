import React from "react";
import { Composition, Still, registerRoot } from "remotion";
import { Ep2, EP2_SECONDS } from "./Ep2";
import { CoverCalm, CoverLoud } from "./Cover";

// A / B: the two full cuts (K-drama opening, numbers opening). AS / BS: their Shorts cuts.
// Each as landscape and portrait (V), with sound for Studio and silent for the render that ffmpeg muxes.
const Root: React.FC = () => (
  <>
    <Still id="CoverCalm" component={CoverCalm} width={1920} height={1080} />
    <Still id="CoverLoud" component={CoverLoud} width={1920} height={1080} />
    {(["A", "B", "AS", "BS"] as const).map((cut) => (
      <React.Fragment key={cut}>
        <Composition id={`Ep2${cut}`} component={Ep2} defaultProps={{ cut }} width={1920} height={1080} fps={60} durationInFrames={Math.round(EP2_SECONDS[cut] * 60)} />
        <Composition id={`Ep2${cut}Silent`} component={Ep2} defaultProps={{ cut, silent: true }} width={1920} height={1080} fps={60} durationInFrames={Math.round(EP2_SECONDS[cut] * 60)} />
        <Composition id={`Ep2${cut}V`} component={Ep2} defaultProps={{ cut, vertical: true }} width={1080} height={1920} fps={60} durationInFrames={Math.round(EP2_SECONDS[cut] * 60)} />
        <Composition id={`Ep2${cut}VSilent`} component={Ep2} defaultProps={{ cut, vertical: true, silent: true }} width={1080} height={1920} fps={60} durationInFrames={Math.round(EP2_SECONDS[cut] * 60)} />
      </React.Fragment>
    ))}
  </>
);

registerRoot(Root);
