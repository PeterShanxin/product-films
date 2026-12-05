# Story: 一条反馈，三天两个版本

## The one thing to remember

A real person used the app, asked for one thing, and three days later the
app was better. Told as a funny, honest developer diary: the downloads are
real, the stars are 4 (one is mine), and the feedback started a sprint.

## Why this story

The research (RESEARCH.md) showed that the same feeling told plainly gets
little reach; hits pair it with a contrast. This film has two real ones:
**881 downloads vs 4 stars**, and **one sentence of feedback vs 3 days,
2 releases, 31 PRs**. The product (drag the subtitles, the Translation Island)
is the payoff, not the opening.

Direction from the brief: A (developer diary) + B (feedback chain reaction)
as the body, a little C (self-roast), no D (searching for the user).

## Structure (all three cuts)

| # | Section | Picture | Sound |
| --- | --- | --- | --- |
| 1 | Hook | Download counter rolls to 881; eleven Store bars rise (1–5 devices a day) | Light hand-drum groove and vibes from frame 0 |
| 2 | "4" | GitHub repo header; the camera pushes into the Star counter: **4** | Music stops dead; one 叮; the cat reads the fact in silence |
| 3 | Self-roast | The 4 becomes four stars; the first gets a ring and the sticker 「我自己点的」, then droops | A two-note "womp" |
| 4 | Feedback | The stars gather into a dot → notification 「收到 1 条新反馈 #371」 → the real issue card; the two key phrases get a marker; sticker 「真·用户！」 | Message tone; warm chords return |
| 5 | Free days | 「刚好 / 这几天有空」 stamps line by line, 「开干！」 | Snare build, drop on 开干 |
| 6 | Sprint 1 | Real merged PRs scroll in, a counter and a clock (12月2日 01:09 → …); #381 lights up; **v0.13.0** stamps | Driving hand drums; hit on 发布 |
| 7 | Demo | The release tag opens into a screen playing Sintel; the cursor drags the translated plate into the top black bar while the capture frame stays and glows; the next line is translated in the new spot; a double-click glides it home | Lighter groove |
| 8 | Twist | The screen dims (「本来想收工了……」) — 「并没有」 — the feed slams back, day 3, **v0.14.0** | Fake ending, then the drive again |
| 9 | Island | The v0.14.0 pill becomes the Translation Island on the whole screen, the camera pushes in and the island glints on 「翻译岛」: loading → waiting → language picker (简体 → 日语) → controls → exit, then 「翻译已停止，妙影仍在后台运行」 and it folds away | Climax: violin line over the groove |
| 10 | Tally + callback | 「3 天 · 2 个版本 · 31 个 PR」; the Star button returns, its counter spins… **4** | Dead stop again; 叮 |
| 11 | Thanks | The closed issue; its sentence becomes a subtitle plate and drifts up; then an empty feedback box 「下一个功能……」 | Warm, no drums |
| 12 | Brand | The box becomes the mark; Meowcal Sub · 妙影; 现已登陆 Windows · GitHub · Microsoft Store | Final chord, chime glissando |

## Narration script (B and C)

Voice A is the developer (B: designed AI voice; C: the owner's cloned voice).
Voice B is the Meowcal cat: flat, unimpressed, factual. Source of truth:
[`vo/script.json`](vo/script.json).

| Line | Voice | Text |
| --- | --- | --- |
| h1 | A | 我做的软件，真的有人在用。 |
| h2 | A | 然后，我打开了 GitHub…… |
| h3 | B | 截至目前，Star 数量：四。 |
| h4 | B | 其中一颗，还是开发者自己点的。 |
| h5 | A | （尴尬地笑）……行吧。 |
| f1 | A | 但就在前几天，真的有人在 App 里给我提了建议！ |
| f2 | A | 想把翻译字幕挪个地方，又不动识别区域。 |
| c1 | A | 这么小的需求，我可太开心了。 |
| c1 | A | App 里的反馈功能，两周前才刚上线。 |
| c1b | A | 真的有人在用，还认真告诉我想要什么，我可太开心了！ |
| c2 | A | 刚好这几天有空，那就……开干！ |
| m1 | B | 反馈凌晨一点送达。当晚，功能合并。 |
| m2 | A | 零点一三，发布！ |
| d1 | A | 翻译字幕随便拖，识别框纹丝不动。 |
| d2 | B | 双击字幕，一键复位。 |
| t1 | A | 本来想收工了…… |
| t2 | B | 事实证明，并没有。 |
| t3 | A | 越改越上头。第三天，零点一四也来了！ |
| i1 | A | 这次我最喜欢的新功能：翻译岛。 |
| i2 | A | 加载、等待、换语言、退出，全在这颗小药丸里。 |
| r1 | A | 三天，两个版本，三十一个 PR。 |
| r1b | A | 这战绩，能不能挑战一下全网最忙的独立开发者？ (big type: 挑战 / 全网最忙的 / 独立开发者？) |
| r2 | B | 然而，Star 数量：仍然是四。 |
| r3 | A | （笑）没关系。 |
| e1 | A | 如果你就是那位提建议的用户，谢谢你。 |
| e2 | A | 你的一句话，真的让妙影变好了。 |
| e3 | A | 下一个功能，你来提。 |

## On-screen lines (A, no narration)

The same sections, told by large captions and the picture:
我的软件，真的有人在用。 · 然后，我打开了 GitHub…… · Star 数量：4。 ·
其中一颗，是我自己点的。 · ……行吧。 · 直到前几天—— · 有人在 App 里给我提了建议！ ·
想拖动翻译字幕，又不动识别区。 · (挑战全网最忙的独立开发者, as big type) ·
凌晨一点收到，当晚就合并。 · v0.13，发布！ · 翻译字幕随便拖，识别框纹丝不动。 ·
双击，一键复位。 · 本来想收工了…… · 并没有。 · 越改越上头，第三天，v0.14 也来了！ ·
我最喜欢的新功能：翻译岛。 · 加载、等待、换语言、退出，全在这颗小药丸里。 ·
(3 天 · 2 个版本 · 31 个 PR, as big type) · 挑战结束。Star：还是 4。 · 没关系。 ·
如果你就是那位提建议的用户：谢谢你。 · 你的一句话，真的让妙影变好了。 · 下一个功能，你来提。

## Lines considered and dropped

- 「不敢说我是全网最勤奋的开发者……」 — the brief asked not to hedge the joke.
- 「全网寻找这位用户」 — direction D, ruled out.
- A thanks line read in the user's voice — the user is never voiced; the
  issue is shown as text and paraphrased by the narrator.
