import score from "../audio/score.json";

export const FPS = 60;
export const W = 1920;
export const H = 1080;

const frame = (seconds: number) => Math.round(seconds * FPS);
const c = score.cues;

// One clock for picture and sound: every frame number below comes from the
// score's cue table (audio/score.json), which the renderer checks for onsets.
export const F = {
  slam: c.slam.map(frame),
  question: frame(c.question),
  // The question lets go and falls into place as a subtitle on a screen.
  settle: frame(c.question) + 60,
  press: frame(c.press),
  confirm: frame(c.confirm),
  land: frame(c.land),
  relay: c.relay.map(frame),
  pullback: frame(c.pullback),
  statement: frame(c.statement),
  reel: c.reel.map(frame),
  logo: frame(c.logo),
  name: frame(c.name),
  tagline: frame(c.tagline),
  channels: c.channels.map(frame),
  end: frame(score.seconds),
};

// launch-15s-v2's selector, capture frame and hint run on their own clock;
// this shift puts their Enter press (frame 97 there) on our confirm cue.
export const SELECTOR_SHIFT = F.confirm - 97;
