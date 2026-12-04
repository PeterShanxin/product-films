// Renders the four covers to feedback-story/out/covers/.
import { execFileSync } from "node:child_process";

for (const id of ["Cover1Contrast", "Cover2SelfStar", "Cover3Challenge", "Cover4Island"]) {
  execFileSync("npx", ["remotion", "still", "feedback-story/src/index.tsx", id, `feedback-story/out/covers/${id}.png`, "--public-dir=feedback-story/public"], { stdio: "inherit", shell: true });
}
