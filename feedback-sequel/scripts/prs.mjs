// Real numbers for the sequel from GitHub (PeterShanxin/Meowcal-Sub), pinned to one snapshot so the narration stays true.
// "Since episode 1" = merged after v0.14.0 was published (the last release episode 1 covered).
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const SNAP = "2026-12-13T02:00:00Z"; // 10:00 Beijing, Dec 13
const gh = (...a) => execFileSync("gh", a, { encoding: "utf8", maxBuffer: 1 << 26 });
const rel = JSON.parse(gh("release", "list", "--repo", "PeterShanxin/Meowcal-Sub", "--limit", "40", "--json", "tagName,publishedAt,isDraft"));
const since = rel.find((r) => r.tagName === "v0.14.0").publishedAt;
const prs = JSON.parse(gh("pr", "list", "--repo", "PeterShanxin/Meowcal-Sub", "--state", "merged", "--search", "merged:>=2026-12-05", "--limit", "500", "--json", "number,title,mergedAt"))
  .filter((p) => p.mergedAt > since && p.mergedAt < SNAP).sort((a, b) => a.mergedAt.localeCompare(b.mergedAt));
const bj = (iso) => new Date(new Date(iso).getTime() + 8 * 3600e3);
const sat = prs.filter((p) => bj(p.mergedAt).toISOString().slice(0, 10) === "2026-12-12").map((p) => { const d = bj(p.mergedAt); return d.getUTCHours() * 60 + d.getUTCMinutes(); });
const releases = rel.filter((r) => !r.isDraft && r.publishedAt > since && r.publishedAt < SNAP).map((r) => r.tagName);
const stars = JSON.parse(gh("api", "repos/PeterShanxin/Meowcal-Sub")).stargazers_count;
const out = { snapshot: SNAP, since, merged: prs.length, saturday: sat, releases, stars, feed: prs.map((p) => ({ n: p.number, title: p.title })) };
fs.writeFileSync(fileURLToPath(new URL("../src/prs.json", import.meta.url)), JSON.stringify(out));
console.log(JSON.stringify({ since, merged: out.merged, saturday: sat.length, releases, stars }));
