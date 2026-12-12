# Meowcal Sub launch film: the glyph swarm

A new 20-second launch film for Meowcal Sub, separate from `launch-15s` and its
remake `launch-15s-v2`. Landscape, 1920×1080, 60 fps, 120 BPM.

**Idea.** Subtitles you cannot read are made of the same points of light as
subtitles you can. The film is one swarm of about twelve thousand points: it
slams into foreign lines on the first four beats, falls onto a screen as a real
subtitle, pours from the capture frame into the translation plate, re-forms on
every cut of a language relay, is held inside the PC, and closes into the app
icon.

## Beats

All times come from `audio/score.json` → `cues`; the picture reads the same
table (`src/clock.ts`).

| Time | Beat | Picture |
| --- | --- | --- |
| 0–2 s | Hook | Four subtitle lines (Japanese, Korean, French, German) slam in, one per beat |
| 2–4 s | Question | "Can't read the subtitles?" It lets go and settles on a screen as a burned-in subtitle |
| 4–5 s | Select | The app's selector: drag across the line, press Enter on the beat |
| 5–7 s | Translate | The frame scans; a second swarm lifts off the line and lands in the plate as the translation on the downbeat |
| 7–11 s | Relay | Eight cuts, accelerating: Korean, French, Chinese and Spanish into English, then English into Chinese, Japanese, Korean and French |
| 11–16 s | Local | The camera pulls back: the screen is one PC and everything read stays inside it. "Everything runs on your PC." then "No cloud. / account. / cost." |
| 16–20 s | Brand | The PC's outline closes into the icon's tile, the swarm lands as the icon and bursts; name, line, and where it is live |

## Render

```text
npm run audio:glyphs     # score → launch-glyphs/public/audio/soundtrack.wav
npm run studio:glyphs    # preview
npm run render:glyphs    # launch-glyphs/out/meowcal-sub-launch-glyphs.mp4
node launch-glyphs/scripts/stills.mjs <dir> <frame>... --film=glyphs
```

`audio:glyphs` needs the `acoustic-score` renderer (its `scripts/` folder; pass
the path as an argument if it is not under `~/.claude/skills`). The render
script muxes the score with ffmpeg so the AAC encoder delay does not shift the
sound against the picture.

## How it is built

- `src/particles.ts`: every formation is sampled from the same canvas text the
  film then draws, so the swarm lands on the exact pixels of the real line.
  Positions are a closed-form function of the frame (no simulation state), so
  frames render in any order.
- `src/Stage.tsx`: the swarm is drawn as streaks from each point's position a
  shutter ago, which gives motion blur for free; a blurred copy adds the glow.
- The selector, capture frame, hint, island and icon come from
  `launch-15s-v2/src/film` (measured against the app's CSS there); the subtitle
  lines and backdrops come from `launch-15s`.

## Product accuracy

Checked against Meowcal Sub v0.15.0 (the latest public release).

- Shown: selecting a subtitle area by dragging, **Confirm and start** with
  Enter, the capture frame, the translation plate (Dark, no outline), the
  Translation Island's language pair with Subtitle style and Exit, and
  translation between the app's languages. Traditional Chinese is left out.
- Claims: "Everything runs on your PC" (capture, recognition and translation
  run locally), "No cloud", "No account", "No cost" (free and open source; no
  cloud account or API key is needed for normal use). First-time setup still
  downloads the engine and model; the film does not say otherwise.
- No numbers appear in the film.
- Staged, not literal: the swarm is the film's picture of reading and
  translating; the app shows no particles. The pair changes with a cut instead
  of through the language picker, and translations land faster than a real PC
  produces them.

## Music

Written to the cue table and rendered from recorded CC0 instruments with
`acoustic-score` (`audio/score.json`): dry kick and cajon for the pulse,
shaker, one vibraphone chord per bar over cello and viola, a legato violin
line from the first translation to the logo, ocean drum under the flows,
chimes and glass only on the logo and the three channels. Sample sources and
licences are listed in the renderer's instrument bank.

## Assets

- Backdrops and grain: copied from `launch-15s/public/scenes` (see that film's
  README for their source).
- End-card marks, one colour: the Windows logo, GitHub's Invertocat (Octicons
  `mark-github`) and Microsoft's Fluent System Icons `Store Microsoft` (MIT).
  Names follow each owner's trademark guidance; no endorsement is implied.
