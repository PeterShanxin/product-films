// Renders the covers to feedback-story/out/covers/ (Cover.tsx lists them).
import { execFileSync } from "node:child_process";

for (const id of ["Cover1Contrast", "Cover2SelfStar", "Cover3Challenge", "Cover4Island", "Cover5Cat", "Cover6BiliSelfStar", "Cover7BiliTally"]) {
  execFileSync("npx", ["remotion", "still", "feedback-story/src/index.tsx", id, `feedback-story/out/covers/${id}.png`, "--public-dir=feedback-story/public"], { stdio: "inherit", shell: true });
}
