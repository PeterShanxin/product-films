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
| 11–16 s | Features | The camera pulls back: the screen is one PC. On each beat the white swarm spells a word in another language and the lilac swarm answers in the viewer's, while one line rolls through four features. |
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
| Claims | AI translation. / Easy setup. / 30+ languages. / Free. | AI 翻译。/ 轻松配置。/ 支持 30+ 种语言。/ 完全免费。 |
| Name and line | Meowcal Sub · On your screen. In your language. | Meowcal Sub · 妙影 · 屏上，随心所译 · 现已登陆 |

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
- Claims, one per beat: "AI translation" (the README's own words: on-device
  OCR and AI translation), "Easy setup" (the setup wizard installs and tests
  the engine; the app does not call it one-click, so the film does not
  either), "30+ languages" (see below), "Free" (free and open source).
- "30+" is the only number in the film and it describes v0.16.0, not v0.15.0:
  v0.16.0 translates into 36 languages (`docs/releases/v0.16.0.md`; the
  registry `core/config/language-registry.v1.json` lists 38, and
  `src/ui/languages.ts` withholds Kazakh and Mongolian). The film rounds down
  to the tens. v0.15.0 offers 8, so this cut should go out with v0.16.0.
- The closing line ("On your screen. In your language." / 屏上，随心所译) was
  written for the film; it is not the README's tagline.
- The word pairs spelled inside the PC (ありがとう, 사랑해, Bonjour, Willkommen
  and their translations) are illustrations, not app output.
- Staged, not literal: the swarm is the film's picture of reading and
  translating; the app shows no particles. The pair changes with a cut instead
  of through the language picker, and translations land faster than a real PC
  produces them.

## Music

Synthesised from code (`audio/synth.py`, Python with numpy and scipy) and
written for this film: E minor, a broken beat (kick on 1, the "and" of 2 and
3; snare on 2 and 4), chords stabbed in a 3-3-2 rhythm over a sub bass, and
one lead line that the logo answers in G major. Two earlier takes were
dropped after review: an acoustic one (less exciting) and one in
`launch-15s`'s sound world (too familiar). No samples or licensed music. Cue
times come from `audio/score.json`; the note events in that file belong to
the acoustic take and are no longer rendered.

## Assets

- Backdrops (`public/scenes/photo/`): nine AI-generated stills made for this
  film with Codex image generation, one place per subtitle line. Not stock
  footage; none are shared with `launch-15s`. Grain: copied from `launch-15s`.
- End-card marks, one colour: the Windows logo, GitHub's Invertocat (Octicons
  `mark-github`) and Microsoft's Fluent System Icons `Store Microsoft` (MIT).
  Names follow each owner's trademark guidance; no endorsement is implied.
