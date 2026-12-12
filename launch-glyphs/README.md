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
npm run render:glyphs:zh # the cut for Chinese viewers, …-glyphs-zh.mp4
node launch-glyphs/scripts/stills.mjs <dir> <frame>... --film=glyphs
```

The render scripts mux the score with ffmpeg so the AAC encoder delay does
not shift the sound against the picture.

## Two cuts

The same film in two languages, chosen at build time by `REMOTION_LOCALE`
(`src/locale.ts`; the `render:glyphs:zh` script sets it with Windows `set`, and
`scripts/stills.mjs` reads it from the environment).

| | English | Chinese (`zh`) |
| --- | --- | --- |
| Question | Can't read the subtitles? | 字幕看不懂？ |
| Demo | Japanese into English | Japanese into Chinese |
| Relay | four languages into English, then English into four | Korean, French, Spanish and English into Chinese, then Chinese into English once |
| Interface | English app strings | the app's 简体中文 strings (`selector.draw`, `selector.start`, language names from `src/i18n`) |
| Claims | Everything runs on your PC. No cloud. / account. / cost. | 全在你的电脑上运行。不上传。/ 登录。/ 花钱。 |
| Name and line | Meowcal Sub · the English README's tagline | Meowcal Sub · 妙影 · the Chinese README's tagline, 现已登陆 |

The Chinese translations in the plate were written for the film, like the
English ones; they are not output captured from the app.

## How it is built

- `src/particles.ts`: every formation is sampled from the same canvas text the
  film then draws, so the swarm lands on the exact pixels of the real line.
  Positions are a closed-form function of the frame (no simulation state), so
  frames render in any order.
- `src/Stage.tsx`: the swarm is drawn as streaks from each point's position a
  shutter ago, which gives motion blur for free; a blurred copy adds the glow.
- The selector, capture frame, island and icon come from
  `launch-15s-v2/src/film` (measured against the app's CSS there); the subtitle
  lines come from `launch-15s`.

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

Synthesised from code (`audio/synth.py`, Python with numpy and scipy), in the
sound world of `launch-15s`: synth kick and booms, saw pads, a pumping
eighth-note bass, a sixteenth-note arpeggio, claps, hats and risers. Four
slams open it, the groove drops when the first translation lands and runs
through the relay and the pull-back, and the logo resolves to D major. No
samples or licensed music. Cue times still come from `audio/score.json`;
the note events in that file belong to an earlier acoustic take that review
found less exciting, and are no longer rendered.

## Assets

- Backdrops (`public/scenes/photo/`): nine AI-generated stills made for this
  film with Codex image generation, one place per subtitle line. Not stock
  footage; none are shared with `launch-15s`. Grain: copied from `launch-15s`.
- End-card marks, one colour: the Windows logo, GitHub's Invertocat (Octicons
  `mark-github`) and Microsoft's Fluent System Icons `Store Microsoft` (MIT).
  Names follow each owner's trademark guidance; no endorsement is implied.
