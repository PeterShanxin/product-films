// Renders the covers to launch-glyphs/out/covers/ (src/Cover.tsx lists them):
// node launch-glyphs/scripts/covers.mjs
import { bundle } from "@remotion/bundler";
import { getCompositions, renderStill } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const outDir = path.join(root, "launch-glyphs/out/covers");
mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(root, "launch-glyphs/src/index.ts"), publicDir: path.join(root, "launch-glyphs/public"), enableCaching: false });
for (const composition of (await getCompositions(serveUrl)).filter((c) => c.id.startsWith("Cover"))) {
  const output = path.join(outDir, `${composition.id}.jpg`);
  await renderStill({ composition, serveUrl, output, imageFormat: "jpeg", jpegQuality: 92 });
  console.log(output);
}
