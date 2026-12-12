// Renders audio/score.json to public/audio/soundtrack.wav with the
// acoustic-score renderer (recorded CC0 instruments, mastered to -16 LUFS).
//   node launch-glyphs/scripts/score.mjs [path to acoustic-score/scripts]
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const film = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const scripts = process.argv[2] ?? path.join(os.homedir(), ".claude", "skills", "acoustic-score", "scripts");
const out = path.join(film, "out", "score.wav");
mkdirSync(path.dirname(out), { recursive: true });
const run = spawnSync("node", [path.join(scripts, "render-score.mjs"), path.join(film, "audio", "score.json"), out, "--ffmpeg", "ffmpeg"], { stdio: "inherit" });
if (run.status !== 0) process.exit(run.status ?? 1);
copyFileSync(out, path.join(film, "public", "audio", "soundtrack.wav"));