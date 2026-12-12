// Renders review stills: node launch-15s-v2/scripts/stills.mjs <out-dir> <frame> [<frame> ...]
// Options: --film=v1 renders the original launch-15s film for comparison; --scale=0.5
import { bundle, webpack } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const flags = Object.fromEntries(args.filter((a) => a.startsWith("--")).map((a) => a.slice(2).split("=")));
const [outDir, ...frames] = args.filter((a) => !a.startsWith("--"));
const v1 = flags.film === "v1";
const glyphs = flags.film === "glyphs";
const root = process.cwd();
const film = v1 ? "launch-15s" : glyphs ? "launch-glyphs" : "launch-15s-v2";
const id = v1 ? "LaunchFilm" : glyphs ? "LaunchGlyphs" : "LaunchFilmV2";

mkdirSync(outDir, { recursive: true });
// REMOTION_LOCALE=zh picks the Chinese cut of launch-glyphs (src/locale.ts).
const locale = JSON.stringify(process.env.REMOTION_LOCALE ?? "");
const serveUrl = await bundle({
  entryPoint: path.join(root, film, "src/index.ts"),
  publicDir: path.join(root, film, "public"),
  enableCaching: false,
  webpackOverride: (config) => ({ ...config, plugins: [...(config.plugins ?? []), new webpack.DefinePlugin({ "process.env.REMOTION_LOCALE": locale })] }),
});
const composition = await selectComposition({ serveUrl, id });
for (const frame of frames) {
  const output = path.join(outDir, `${v1 ? "v1" : glyphs ? "g" : "v2"}-${String(frame).padStart(4, "0")}.png`);
  await renderStill({ composition, serveUrl, frame: Number(frame), output, scale: Number(flags.scale ?? 1), chromiumOptions: { gl: "angle" } });
  console.log(output);
}
