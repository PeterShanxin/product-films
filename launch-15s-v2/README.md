# Meowcal Sub — 15-second launch film, second cut

A remake of [`../launch-15s/`](../launch-15s/) for Meowcal Sub v0.15.0:
1920×1080, 60 fps, 15 s, H.264 + AAC stereo. Same idea, clock and sound world
as the first film ("the capture box is the whole film", 120 BPM, the same
synthesised score), with the interface of the current app and three new shots.

| Beat | Frames | What happens |
| --- | --- | --- |
| Hook | 0–120 | Out of the glyphs, drag a box round the subtitle, Enter confirms |
| Translation | 120–300 | The line is read, the Translation Island opens, the plate drops |
| Every language | 300–540 | Ten dives through ten films; the box stays locked and the pair changes |
| On your PC | 540–720 | The screen parts into three sheets: screen, on-device OCR, local AI translation |
| Brand | 720–900 | The three sheets fold into the app icon, then the name |

What changed from the first film:

- **Dives, not whip pans.** Each montage cut flies through the old film into
  the next one behind it, about the subtitle, so the capture box never moves.
- **Sampled shutter.** Fast moves are drawn up to 16 times across the shutter
  interval (`Shutter` in `src/Film.tsx`), which gives real motion blur on the
  pull-back, the dives, the explode and the fold.
- **Glass layers.** The exploded view gives each stage a sheet of glass with
  thickness, a shaft of light from the subtitle to the capture frame, and a
  wave of light on the statement.
- **The layers become the logo.** The screen shrinks into the icon's tile, the
  capture frame into its outlined card, the subtitle line into its two bars
  and the translation plate into the lavender card (`src/film/Logo.tsx`).

## Render

Commands run from the repository root; this film uses the shared toolchain.

```bash
npm ci
npm run audio:15s-v2     # score from src/timeline.json
npm run studio:15s-v2    # preview
npm run render:15s-v2    # launch-15s-v2/out/meowcal-sub-launch-film-v2.mp4
python launch-15s-v2/scripts/check_sync.py launch-15s-v2/out/meowcal-sub-launch-film-v2.mp4
node launch-15s-v2/scripts/stills.mjs launch-15s-v2/out/stills 0 120 300 540 780   # review stills
```

The render script muxes the score with ffmpeg after Remotion has rendered the
picture: Remotion's own mux left the AAC encoder delay in, which put the sound
42 ms behind the picture.

`--gl=angle` renders on the GPU. Only the landscape cut has been reviewed; the
layout still scales to other frames but they are not registered.

## Where things live

| Path | What |
| --- | --- |
| `src/timeline.json` | Every cue frame, read by the picture and by `audio/synth.py` |
| `src/film/base.ts` | The app's colours, the overlay geometry at 250 %, the icon's parts |
| `src/film/Worlds.tsx` | The films as planes along a flight line, and the dive between them |
| `src/film/Capture.tsx`, `Hint.tsx` | Selector, hint bar, capture frame, OCR scan |
| `src/film/Island.tsx`, `Plate.tsx` | Translation Island and subtitle plate |
| `src/film/Payoff.tsx`, `Logo.tsx` | Glass layers, and their fold into the icon and lockup |
| `audio/synth.py` | The first film's score, re-cued: a key press, a hit on every dive |

Motion helpers, text measurement, the scenes and their lines, the burned-in
subtitle, the layer labels and the statement are imported from
`../launch-15s/src/film/`. Those modules read the first film's timeline; the
cue frames they use (montage cuts, payoff start, statement, collapse) are the
same in both films and must stay so.

## Product accuracy

What the film shows versus Meowcal Sub v0.15.0 (source at tag `v0.15.0`):

- **Overlay geometry is the app's, at 250 %:** selector line, corner brackets
  and handles (`selector.css`); capture frame 2 px `rgba(232,238,247,0.52)`,
  radius 8 (`overlay.css`); plate as wide as the frame and 10 px under it,
  padding 8/20/10, radius 10, `rgb(11 11 11 / 0.78)`, text 500 at 20 px, and no
  outline, as on a real screen; Translation Island `#05070b`, 13 px, 46 px
  high, 22 px in from the frame's right end and 10 px above it, with its own
  spring (stiffness 380, damping 27).
- **Copy is the app's:** "Drag across one line of subtitles", "Enter · Confirm
  and start" (`overlay-messages.ts`), and language names from
  `src/ui/languages.ts`. All ten pairs use the eight languages the app lists.
- **Staged, not recorded.** The hint bar shows one hint at a time without its
  Cancel button; the island keeps its "started" face (pair, Subtitle style,
  Exit translation) for the whole film, so no latency figure is shown; the
  plate drops from behind the frame on the beat (the app fades it in); the
  pair changes with each film, where a person would use the language picker.
- **Pipeline labels:** "On-device OCR" and "Local AI translation" follow the
  README (built-in PP-OCRv6 or Windows OCR; HY-MT on the PC). The first film's
  "Windows OCR" label is out of date. "Never leaves your PC." is the README's
  privacy table: capture, OCR, translation and overlay stay local.
- **Translations** on the plate are written for the film, not HY-MT output.
- **Brand:** `docs/assets/logo.svg` and "Meowcal Sub" in Segoe UI 600, as
  `wordmark.svg` sets it. No cat mark: the brand guide retired it.

## End card

The closing row names where the app is live: Windows, GitHub and the Microsoft
Store (product `9NNK2X23VLWT`). The marks are one colour: the Windows logo,
GitHub's Invertocat (Octicons `mark-github`) and Microsoft's Fluent System
Icons `Store Microsoft` (MIT). Names follow each owner's trademark guidance;
no endorsement is implied.

## Assets

- Backdrops in `public/scenes/photo/` and the grain are the first film's
  (AI-generated stills, not stock footage).
- The soundtrack is generated from code; no samples or licensed music.

## License

[AGPL-3.0-only](../LICENSE), as for Meowcal Sub. The licence does not grant
rights to the Meowcal Sub name or logo; see the app's
[trademark policy](https://github.com/PeterShanxin/Meowcal-Sub/blob/main/TRADEMARKS.md).
