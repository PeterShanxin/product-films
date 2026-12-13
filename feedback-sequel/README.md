# 挑战全网最忙开发者 · 续集 (Feedback Sequel)

The sequel to [`feedback-story/`](../feedback-story/): what happened to
[Meowcal Sub](https://github.com/PeterShanxin/Meowcal-Sub) in the eight days
after episode 1. A K-drama parody (a fight in the rain that turns out to be
about fried chicken) shows the app reading Korean subtitles and the same line
in ten more languages; then the pull-request tally, the busiest Saturday, the
download fallback, hardware selection, the stars and the four themes.

Same narrator and cat as episode 1.

## Cuts

| Cut | Opening | Length | Compositions |
| --- | --- | --- | --- |
| A | The K-drama, cold | 69.5 s | `Ep2A` (1920×1080), `Ep2AV` (1080×1920) |
| B | The PR counter from frame 0, the K-drama as the demo | 74.5 s | `Ep2B`, `Ep2BV` |
| AS | As A, for Shorts | 55 s | `Ep2ASV` |
| BS | As B, for Shorts | 58.5 s | `Ep2BSV` |

The Shorts cuts drop the hardware and themes chapters (BS also drops the
cat's aside after the counter), so the stars hand straight to the end card.
Both pairs differ only in their opening, for an A/B test of a loud opening
against a calm one. Covers: `CoverLoud` (the drama) and `CoverCalm` (the
numbers), both 1920×1080. Every composition also has a `…Silent` twin used
for rendering.

## Numbers

All from GitHub, pinned to one snapshot (2026-12-13 02:00 UTC) by
`scripts/prs.mjs` and stored in `src/prs.json`; `scripts/film.mjs` refuses to
build if they no longer match what the narration says.

- 108 pull requests merged after v0.14.0 was published (the last release
  episode 1 covered), in 8 days.
- 44 of them merged on Saturday 12 December (Beijing time), the busiest day.
  The timeline in the film has one block per merge, in 20-minute columns.
- Two app releases in that window: v0.15.0 and v0.16.0.
- 8 stars, up from 4 in episode 1.

## What is real and what is drawn

- The ten translations of the punchline are the app's own model's output
  (HY-MT1.5-1.8B Q4_K_M on the app's llama-server, the app's prompt templates,
  three runs each; `scripts/translate.mjs`, results in
  `translations/chicken-langs.json`). Only languages whose three runs were
  correct are shown. German, Russian, Arabic, Thai, Vietnamese and Hebrew
  mistranslated "fried chicken" in this test and are left out.
- The Korean subtitle frame, translation plate and control bar follow the
  app's overlay; the drama itself is made for this film.
- The download card and the hardware tiles are drawings of what the release
  notes describe (v0.16.0 falls back to a mirror in mainland China when the
  primary host is unreachable; the app picks CPU, GPU or NPU). They are not
  screenshots, and the tile the selector lands on is not a benchmark result.
- The four theme windows are screenshots of the app (`public/app/`).

## Render

From the repository root, with `ffmpeg` on the path and the `acoustic-score`
skill in `~/.codex/skills` (or `ACOUSTIC_SCORE_DIR`):

```bash
npm ci
# 1. Fonts → feedback-sequel/public/fonts/ (Inter.ttf, NotoSansSC.ttf, JetBrainsMono.ttf), as in sub2-remix/scripts/assets.json
# 2. Timeline, score and mix for each cut → src/ep2<cut>.json, public/audio/ep2<cut>.wav
npm run audio:feedback-sequel
# 3. Picture and mux
bash feedback-sequel/scripts/render.sh A "" feedback-sequel/out/sequel-A.mp4
bash feedback-sequel/scripts/render.sh A V  feedback-sequel/out/sequel-A-portrait.mp4
bash feedback-sequel/scripts/render.sh AS V feedback-sequel/out/sequel-A-shorts.mp4
# 4. Covers
npm run covers:feedback-sequel
```

`public/fonts/`, `public/vo/`, `public/audio/` and `out/` are git-ignored.
The rain bed is unseeded noise, so two mixes of the same cut are not
byte-identical.

## Source map

| File | Role |
| --- | --- |
| `scripts/film.mjs` | One clock per cut: chapters set their cues, write their music and return their end; then the score and the mix |
| `scripts/prs.mjs` | The GitHub numbers at the pinned snapshot |
| `scripts/translate.mjs` | The punchline through the app's model |
| `scripts/render.sh` | Silent picture, mux, freshness check |
| `src/Ep2.tsx` | The film: every scene reads the cut's cue table in seconds |
| `src/Cover.tsx` | The two covers |
| `src/Cat.tsx`, `src/Cursor.tsx`, `src/theme.tsx` | The cat, the pointer, colours and fonts |
| `vo/script.json`, `vo/lines/` | Narration script, the chosen takes and their timed caption chunks |
| `vo/ko/` | The three Korean lines |

## Assets and credits

- Drama stills (`public/art/drama/`): generated for this film; the people
  shown do not exist.
- Voices: synthesised locally with Fish Audio Drama 3 (Built with Fish
  Audio), the series' AI narrator and cat voices and three Korean voices.
  No real person's voice is used.
- Music: written for this film with `acoustic-score` from recorded CC0
  instrument samples, plus the 808 bass synthesized with ffmpeg for
  `feedback-story/` (`audio/sounds/sub808.wav`).
- Fonts: Inter, Noto Sans SC, JetBrains Mono (SIL OFL 1.1).
