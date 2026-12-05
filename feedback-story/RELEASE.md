# Titles, covers, platform copy and the three cuts

Nothing here is posted. Re-check the items in DATA_AND_EVIDENCE.md
("Rechecks before posting") first: v0.14.0 is published (2026-12-05); the
star count must still be 4.

## Titles

| # | Title | Note |
| --- | --- | --- |
| 1 | 独立开发者收到用户反馈后能有多疯狂？ | A question the film answers in its first 20 s. |
| 2 | 用户提了一个小需求，我连发了两个版本 | The accurate form of 「用户随口提了一个需求，开发者直接杀疯了」. The feedback was a considered one-sentence request sent through the form, so 「随口」 overstates it; 「杀疯了」 is fine as tone. |
| 3 | 只有 4 颗 Star，却真的有人在用我的软件 | Backed by Store devices active every day 11.22–12.02 and the feedback itself. Prefer 「真的有人在用」 over 「每天都有人在用」: the daily counts could include the developer's own device. |
| 4 | 谁懂啊，真的有人在用我做的软件！ | Pure emotion; needs a cover with the contrast. |
| 5 | 挑战全网最忙的独立开发者 | Works best on the cover, not as the title. |
| 6 | 一条用户反馈，让我三天发了两个版本 | Plain and searchable; good for Bilibili. |

## Covers (out/covers/, 1080 × 1440)

| Cover | Idea | Reads at feed size as |
| --- | --- | --- |
| `Cover1Contrast` | 881 次 against Star 4 → 「但真的有人在用！」 | the number gap |
| `Cover2SelfStar` | Four stars, one circled in red marker → 「是我自己点的」 | a meme screenshot |
| `Cover3Challenge` | 「挑战全网最忙的独立开发者」 over the real PR feed, 「3 天 2 个版本」, two release tags | a challenge poster |
| `Cover4Island` | 「用户提了个建议 / 我连发两个版本」, the island and a translated plate over Sintel's face | the product and a face |

### Recommended pairs

| Platform | Title | Cover | Why |
| --- | --- | --- | --- |
| Xiaohongshu (first post) | 1 · 独立开发者收到用户反馈后能有多疯狂？ | 2 · 是我自己点的 | Title asks; cover answers with a joke. Neither repeats the other. |
| Xiaohongshu (alternate / A–B test) | 4 · 谁懂啊，真的有人在用我做的软件！ | 3 · 挑战全网最忙的独立开发者 | The pairing from the brief: emotion + challenge. |
| Bilibili | 6 · 一条用户反馈，让我三天发了两个版本｜独立开发日记 | 4 · 翻译岛 | Bilibili viewers click for the product and the process; the face reads well in the grid. |
| YouTube Shorts | My app has 4 GitHub stars (one is mine). Then a real user sent feedback. | first frame (the 881 counter) | Shorts use a frame; the film opens on the counter. |

## Description (Xiaohongshu / Douyin, `description.zh-CN.txt`, UTF-8 with BOM)

```
标题：独立开发者收到用户反馈后能有多疯狂？

我做的字幕翻译软件「妙影」，GitHub 只有 4 颗 Star（其中一颗是我自己点的），但真的有人在用。
前几天，有人在 App 里给我提了个建议：想自由拖动翻译字幕。反馈功能两周前才上线，真的有人在用，太开心了。刚好这几天有空，当天做完，三天发了两个版本，还顺手做了「翻译岛」。做完回头一看，这战绩能挑战全网最忙的独立开发者了吧？
谢谢这位朋友。下一个功能，你来提 👇

妙影 Meowcal Sub：在 Windows 11 上本地识别并翻译字幕，免费开源。GitHub、Microsoft Store 搜「Meowcal Sub」。

#独立开发 #独立开发者 #程序员日常 #BuildInPublic #开源软件 #Windows软件 #字幕翻译

画面中的电影：《Sintel》© Blender Foundation｜durian.blender.org，CC BY 3.0。
```

Bilibili adds one line on how it was made: 「配音、画面和配乐都是用代码做的；B 版和 C 版的旁白在本机生成（Fish Audio Drama 3），C 版用的是我自己的声音克隆。」

YouTube (English):

```
My subtitle-translation app has 4 GitHub stars (one is mine). Then a real user sent feedback from inside the app — so I shipped two releases in three days.
Meowcal Sub · free and open source for Windows: github.com/PeterShanxin/Meowcal-Sub
Sintel © Blender Foundation | durian.blender.org (CC BY 3.0). Narration made locally with Fish Audio Drama 3.
#indiedev #buildinpublic #opensource
```

## The three cuts

No viewing data exists yet. The measured rows are measurements; everything
else is the maker's judgement, made from frames and meters. **The narration
has not been auditioned by a person** — the agent that made it cannot hear —
so the voice rows below need the owner's ear before a cut is chosen.

| | A · no narration | B · AI narrator + cat | C · owner's voice + cat |
| --- | --- | --- | --- |
| Length | 62.5 s | 74.75 s | 82 s |
| Narration (measured) | — | narrator 4.9 chars/s, every line transcribed back word for word | narrator 4.3 chars/s; likeness to the owner's real voice median 0.665 (0.60–0.80 on 16 of 18 lines; 0.35 and 0.41 on 「零点一三，发布！」 and 「开始！」); owner's own clips score 0.89–0.91 |
| First 3 seconds | Counter and bars with a large line; works muted (feed autoplay) | Same picture plus a voice: the claim lands in 2 s without reading | As B, in the developer's own voice |
| Understanding | 24 lines to read in 62 s; the GitHub and issue text is English | Easiest: hear the story, glance at the picture | Same as B |
| Humour | The "4" stop works as a silent beat; the deadpan line has to be read | Strongest: the cat says the joke flatly into silence | Strongest if the clone sounds like the owner; a real person beside a deadpan AI cat is the funnier pairing |
| Feeling | Neutral | Warm narrator, but recognisably a designed voice | Most personal; the thanks is in the developer's voice |
| Product clarity | Drag and island shown; the words carry the "why" | Narration explains while the hands show | Same as B |
| Pace | Fastest | Good | ~8 % slower narrator than B, after the same speed-up |
| Cost to change a line | Edit text, rebuild timeline | One command (~1 min per line) | One command; three takes ranked by likeness; check by ear |

### Decision (owner, 2026-12-05)

**B is the main cut.** The owner prefers the AI narrator to their own cloned
voice and expects it to reach a wider audience. B v2 changes, from their
review:

- The cat voice is pitched up 8 semitones (about 220 → 350 Hz, formants with
  it), so it sounds small, well above the narrator, instead of a low adult
  woman's voice.
- The cat is drawn beside its captions: a deadpan lavender cat whose mouth
  follows its own voice, with three talking strokes and a blink after each line.
- New music: short-video pop (four-on-the-floor kick, clap, sixteenth hats, an
  808, piano stabs, one violin hook doubled by piano), with drops on
  「开始！」, the v0.14 slam and the Translation Island, and the dead stops on
  both "4"s kept. The narration ducks it by about 6 dB instead of 12.
- The narrator keeps 「我」: it is one developer's diary, and 「我们」 would
  blur the "indie developer" premise.

C stays as a variant; A remains the silent-friendly cut. Both still carry the
earlier score.

Measure afterwards: 3-second hold rate, completion rate, likes per 1 000
views and comments mentioning a feature request. Post C and B (or A and C)
under the same title and cover a few days apart, not on the same day, to
compare them.
