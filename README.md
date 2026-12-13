# Product films

Launch and promotional films for PeterShanxin's products:
[Meowcal Sub](https://github.com/PeterShanxin/Meowcal-Sub),
[Meowcal Sub 2](https://github.com/PeterShanxin/Meowcal-Sub-2) and
[Remote Commander Tray](https://github.com/PeterShanxin/Remote-Commander-Tray).
(Formerly `Meowcal-Sub-films`; old links redirect here.)
Each film lives in its own folder with its own README, source, score and
render instructions. Picture and sound are generated from code and share one
frame-based timeline per film.

## Films

### Remote Commander Tray

| Folder | Film | Cuts | Status |
| --- | --- | --- | --- |
| [`feedback-sequel/`](feedback-sequel/) | 挑战全网最忙开发者 · 续集: the eight days after `feedback-story/`. A K-drama parody about fried chicken shows Korean subtitles and 30+ languages; then 108 merged pull requests, 44 of them in one Saturday, the download fallback, hardware selection, stars and themes. Two cuts that differ only in their opening (the drama, or the numbers), each with a Shorts cut. | 69.5 s and 74.5 s, landscape and portrait; 55 s and 58.5 s Shorts; two landscape covers | Released: [feedback-sequel-v1.0.0](https://github.com/PeterShanxin/product-films/releases/tag/feedback-sequel-v1.0.0) |
| [`feedback-story/`](feedback-story/) | 一条反馈，三天两个版本: a developer diary — 881 downloads, 4 GitHub stars (one the developer's own), a real user's feedback from the app, then two releases in three days and the Translation Island. Three cuts compare no narration, an AI narrator and the owner's cloned voice. | 62–82 s portrait ×3, four 3:4 covers | In review |
| [`remote-commander-tray-launch/`](remote-commander-tray-launch/) | Using Desktop Commander Remote? Close its window and your PC goes offline. One take in which that PowerShell window folds into the tray's real status icon, which then starts at sign-in, restarts after a crash, asks only when sign-in is needed, and opens its real menu. English and Chinese cuts. | 35 s landscape 1080p60 (EN + ZH) and covers | Released: [rct-launch-v1.1.0](https://github.com/PeterShanxin/product-films/releases/tag/rct-launch-v1.1.0) |

### Meowcal Sub

| Folder | Film | Cuts | Status |
| --- | --- | --- | --- |
| [`sub2-remix/`](sub2-remix/) | 好字幕，自动上屏。 Launch film for [Meowcal Sub 2 · 妙影2](https://github.com/PeterShanxin/Meowcal-Sub-2): 想看的片，只有外语字幕？ over a horror scream, a cold open cut on the beat, then one take over Sintel in which the app finds the fansub, recognises the line on screen and keeps the second subtitle in step through a pause and a rewind. | 50.9 s portrait and 3:4 cover | Released: [sub2-remix-v1.1.0](https://github.com/PeterShanxin/product-films/releases/tag/sub2-remix-v1.1.0) |
| [`astra-first-look/`](astra-first-look/) | 第一眼哇塞，第二眼偷懒: the owner's first try of GPT-6.2 Astra on a launch film. Astra's own film plays at its native 24 fps, then its four animated photos; zooming into three of them shows that only one region of each still moves, measured from Astra's own shader. | 46 s portrait and 3:4 cover | Released: [astra-first-look-v1.0.0](https://github.com/PeterShanxin/product-films/releases/tag/astra-first-look-v1.0.0) |
| [`fable-vs-astra/`](fable-vs-astra/) | 两个 AI 做宣传片，你选哪边？ The same promo request to GPT-6 Astra, then Fable 5.2, in a typed chat; each film plays in turn with comments under it. | 152 s portrait and 3:4 cover | Released: [fable-vs-astra-v1.0.0](https://github.com/PeterShanxin/product-films/releases/tag/fable-vs-astra-v1.0.0) |
| [`brand-evolution/`](brand-evolution/) | 换上新意，继续入戏: one continuous take from the old layout to the Chinese interface, a real viewing demo, the old cat logo becoming the new mark, and the name 妙影. | 32 s landscape and 3:4 cover | Released: [brand-evolution-v1.0.0](https://github.com/PeterShanxin/product-films/releases/tag/brand-evolution-v1.0.0) |
| [`reading-test/`](reading-test/) | 看个剧，还要做题？ A film scene turns into a reading test; a translated subtitle resolves the misunderstanding. | 21.6 s portrait and 3:4 cover | Approved; [v1.0.0](https://github.com/PeterShanxin/product-films/releases/tag/reading-test-v1.0.0) |
| [`launch-15s-v2/`](launch-15s-v2/) | Launch film, second cut for v0.15.0: the capture box stays locked while the camera dives through ten films, the screen parts into glass layers, and the layers fold into the app icon. | 15 s landscape | In review |
| [`launch-glyphs/`](launch-glyphs/) | Launch film for v0.16.0 (屏上，随心所译): one swarm of light points forms unreadable subtitles, pours into the translation plate, relays through the languages, spells a word and its translation on each beat inside the PC and closes into the app icon. English and Chinese cuts. | 20 s landscape 1080p60 (EN + ZH) and covers | Released: [launch-glyphs-v1.0.0](https://github.com/PeterShanxin/product-films/releases/tag/launch-glyphs-v1.0.0) |
| [`launch-15s/`](launch-15s/) | Launch film: the capture box is the whole film. | 15 s, landscape, vertical and square | Released: [v1.0.0](https://github.com/PeterShanxin/product-films/releases/tag/v1.0.0) |
| [`cat-drama/`](cat-drama/) | 就差这一句: cats watch a melodrama, the translation drops out at the climax, and Meowcal Sub reads the subtitle. | 60 s landscape and portrait, 30 s portrait, English 60 s | Released: [cat-drama-v1.2.0](https://github.com/PeterShanxin/product-films/releases/tag/cat-drama-v1.2.0) |
| [`read-beyond-language/`](read-beyond-language/) | Read beyond language: a subtitle selection opens into understanding. | 15 s | Alternative concept, kept as its own project |
| [`early-launch/`](early-launch/) | Earlier launch video, preserved for reference. | 15 s | Needs improvement |

## Working in this repository

`launch-15s/`, `cat-drama/`, `reading-test/`, `fable-vs-astra/`, `sub2-remix/`, `astra-first-look/`, `feedback-story/` and `feedback-sequel/` share one Remotion toolchain at
the repository root (`package.json`, `remotion.config.ts`, `tsconfig.json`).
`read-beyond-language/`, `brand-evolution/` and `remote-commander-tray-launch/` have their own `package.json` and install separately.
Run everything from the repository root:

```bash
npm ci
npm run typecheck
npm run studio:15s
npm run studio:cat-drama
npm run studio:reading-test
```

Rendering, audio and asset details are in each film's README. Videos rendered
from the shared toolchain go to a git-ignored `out/` inside the film's folder and
are published as release assets, not committed.

`cat-drama/` reuses the selection box, translation plate and brand lockup from
`launch-15s/src/film/`, so changes there affect both films.

## Adding a film

Create a top-level folder with a `README.md`, a `src/index.ts` that registers its
compositions, and a `public/` directory. Add `studio:<name>` and audio scripts to
`package.json` with `--public-dir=<name>/public`, and add `<name>/src` to
`tsconfig.json`. Keep timeline, score and review scripts inside the folder.

## License

Source is licensed under [AGPL-3.0-only](LICENSE), as for Meowcal Sub, except
`remote-commander-tray-launch/`, which is MIT licensed like Remote Commander Tray
(its own `LICENSE`). The license
does not grant rights to the Meowcal Sub name or logo; see the app’s
[trademark policy](https://github.com/PeterShanxin/Meowcal-Sub/blob/main/TRADEMARKS.md).
Asset provenance is recorded in each film's README; `read-beyond-language/`
keeps its own license notices in `licenses/`.
