# 一条反馈，三天两个版本 · Feedback story

A short developer-diary film for Meowcal Sub · 妙影 (portrait 1080 × 1920,
60 fps): the app has 881 installer downloads and 4 GitHub stars (one is the
developer's), a real user sends feedback from the app, and three days later
there are two releases and a new Translation Island. Three cuts test what
narration does to the same story.

| Cut | Composition | Length | Sound |
| --- | --- | --- | --- |
| A | `StoryA` | 62.5 s | Score only; large on-screen lines carry the story |
| B (main) | `StoryB` | 74.75 s | Designed AI narrator + the deadpan cat (pitched up, drawn on screen); short-video pop score |
| C | `StoryC` | 82 s | The owner's cloned voice + the same second voice |

Story, script and storyboard: [STORY.md](STORY.md). Every number and date:
[DATA_AND_EVIDENCE.md](DATA_AND_EVIDENCE.md). Reference research:
[RESEARCH.md](RESEARCH.md). Titles, covers, platform copy and the comparison
of the three cuts: [RELEASE.md](RELEASE.md).

## Build

From the repository root (shared Remotion toolchain):

```bash
npm ci
npm run studio:feedback-story                     # preview all cuts and covers
```

Narration (B, C) needs Drama 3 Studio running and the `voiceover` skill
(`~/.codex/skills/voiceover`). Voice profiles and the owner's recordings are
private (`~/.voiceover`) and are not in this repository.

```bash
# 1. Narration → public/vo/<cut>/ (manifest.json, one WAV per line)
node ~/.codex/skills/voiceover/scripts/vo.mjs render feedback-story/vo/script.json --out feedback-story/public/vo/B --takes 2
node ~/.codex/skills/voiceover/scripts/vo.mjs render feedback-story/vo/script.json --out feedback-story/public/vo/C --roles A=owner-free --tempo A=1.15 --takes 3
# 2. Timeline (shared clock for picture, captions and score) → src/generated/, out/captions.<cut>.srt
node feedback-story/scripts/timeline.mjs A     # and B, C
# 3. Score → out/score.<cut>.wav (acoustic-score), then the mix → public/audio/mix.<cut>.wav
node feedback-story/scripts/score.mjs A
node ~/.codex/skills/acoustic-score/scripts/render-score.mjs feedback-story/audio/score.A.json feedback-story/out/score.A.wav --ffmpeg ffmpeg --film "Feedback story (indie dev) A"
node feedback-story/scripts/mix.mjs A
# 4. Picture
npx remotion render feedback-story/src/index.tsx StoryA feedback-story/out/feedback-story-A.mp4 --public-dir=feedback-story/public --crf=16
# 5. Covers (Cover4Island needs the still first)
ffmpeg -ss 10 -i feedback-story/public/footage/sintel-tent.mp4 -frames:v 1 -q:v 2 feedback-story/public/cover/sintel-still.jpg
npm run covers:feedback-story
```

`public/footage/`, `public/vo/`, `public/audio/`, `public/fonts/` and `out/`
are git-ignored. Footage: cut `public/footage/sintel-tent.mp4` from Sintel
(133.0–157.5 s, `ffmpeg -ss 133 -t 24.5 -an -crf 17`), with Sintel's English
subtitle stream and `sintel_chs.srt` from download.blender.org. Fonts: as in
`sub2-remix/scripts/assets.json`.

## Source map

| File | Role |
| --- | --- |
| `scripts/timeline.mjs` | Sections, on-screen lines (A), narration placement (B, C) on the 120 BPM grid; cues; PR montage ticks; SRT |
| `scripts/score.mjs` | One through-composed short-video pop score per cut from the cue table (kick, clap, hats, an ffmpeg-built 808, piano, a violin hook, chimes); dead stops on both "4"s, drops on 「开始！」, the v0.14 slam and the island |
| `scripts/mix.mjs` | Narration placement, ducking, −14 LUFS master |
| `src/Hook.tsx` | Downloads, Store bars, the GitHub header, the push into "4", the four stars |
| `src/Feedback.tsx` | Notification → issue #371 card, challenge type |
| `src/Sprint.tsx` | PR feed, counter and clock, release tags |
| `src/Screen.tsx` | The 1280 × 720 CSS-px screen: Sintel, capture frame, plate, cursor, Translation Island and picker, camera |
| `src/Finale.tsx` | Tally, Star callback, thanks, brand |
| `src/Captions.tsx` | Narrated captions (chunked) and A's on-screen lines |
| `src/Cat.tsx` | The second voice drawn as a deadpan cat: mouth driven by its voice envelope (from `timeline.mjs`), three talking strokes, a blink |
| `src/Cover.tsx` | Five 3:4 covers and two 16:9 Bilibili covers (`npm run covers:feedback-story`) |

## Product accuracy

What the film shows versus what the app does (Meowcal Sub v0.13.0 / v0.14.0
prep, source at `main` 2026-12-05):

- **Overlay geometry is the app's own:** capture frame 2 px
  `rgba(232,238,247,0.52)`, radius 8; plate padding 8/20/10, radius 10,
  `rgb(11 11 11 / 0.784)`, text weight 500 (size 36 of the allowed 20–48); island
  `#05070b`, 13 px Segoe UI, anchored 22 px in from the frame's right edge and
  10 px above it, radius `min(h/2, 20)`, spring stiffness 380 / damping 27;
  picker labels and language names; Chinese UI strings from
  `overlay-messages.ts`. The screen is modelled as 1280 × 720 CSS px (a
  1920 × 1080 laptop at 150 %).
- **Drawn, not screen-recorded.** v0.13.0 keeps the overlay out of screen
  capture (its known limitation), so the overlay is rendered from the app's
  values over real footage instead of a native recording. Island faces are
  composed one after another as a tour; a real session goes loading →
  language pair → waiting → controls.
- **Plate behaviour follows the app:** the plate shows a line 0.7 s after it
  appears and hides 0.25 s after it leaves (`overlay-subtitle-surface.js`:
  no text, no container); a language change clears it and the next line
  arrives in the new language (`overlay-island.js` `changedLanguages`). The
  double-click reset is eased over 0.5 s on film; the app's glide is 180 ms.
- **Backdrop:** a darkened loop of the same Sintel clip with the overlay on
  it runs behind the story (not behind the two screen scenes) so the frame
  always has motion.
- **Capture frame fade:** the app fades the frame after 4 s without the pointer
  (`overlay.js` `FRAME_FADE_DELAY_MS`, 0.6 s in `overlay.css`); the film starts
  it with the screen dimming and eases it over 1.4 s.
- **End card:** the app icon as `docs/assets/logo.svg` draws it, mark on its
  rounded tile; the backdrop clears for it.
- **Before v0.13** the plate sat under the capture region and only the frame
  could be dragged (v0.12.2 `overlay-geometry.js`); the film shows the v0.13
  behaviour: drag the plate alone, the frame stays, double-click resets with
  the 180 ms glide.
- **Translations** on the plate are Sintel's published Chinese subtitle file,
  shown 0.7 s after the line appears; the one Japanese line after the language
  switch is written for the film. Neither is Meowcal's own HY-MT output. The cursor is a Windows 11 arrow.
- **GitHub UI** (repo header, issue card, PR rows, release tag) is redrawn in
  GitHub's dark theme with real data; it is not a screenshot.
- The 「我自己点的」 star is the first stargazer (2026-09-22, PeterShanxin).
  Other stargazers are not shown.

## Assets and credits

- *Sintel* © Blender Foundation, durian.blender.org, CC BY 3.0 (footage, its
  English and Chinese subtitle files).
- Music: written for this film with `acoustic-score`: recorded CC0 instrument
  samples arranged in code (VCSL piano, drums, cymbals and chimes; VSCO 2 CE
  violin, cello and kick) plus an 808 bass synthesized with ffmpeg
  (`audio/sounds/sub808.wav`, built by `score.mjs`). Cuts A and C on disk still
  carry the earlier hand-drum score until they are rebuilt.
- Narration: generated locally with Fish Audio Drama 3 (Drama 3 Studio).
  Built with Fish Audio. Cut C uses the owner's own voice, with consent.
- Fonts: Inter, Noto Sans SC, JetBrains Mono (SIL OFL 1.1).
- GitHub marks and UI are GitHub's; used to show the project's real page.
