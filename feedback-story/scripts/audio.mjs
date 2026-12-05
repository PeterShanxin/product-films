// Score, render and mix one cut: node feedback-story/scripts/audio.mjs B
// The acoustic-score skill lives in ~/.codex/skills (override with ACOUSTIC_SCORE_DIR).
import { execFileSync } from "node:child_process";
import os from "node:os";
import path from "node:path";

const v = process.argv[2] ?? "B";
const skill = process.env.ACOUSTIC_SCORE_DIR ?? path.join(os.homedir(), ".codex", "skills", "acoustic-score");
const run = (...args) => execFileSync("node", args, { stdio: "inherit" });
run("feedback-story/scripts/score.mjs", v);
run(path.join(skill, "scripts", "render-score.mjs"), `feedback-story/audio/score.${v}.json`, `feedback-story/out/score.${v}.wav`, "--ffmpeg", "ffmpeg");
run("feedback-story/scripts/mix.mjs", v);
