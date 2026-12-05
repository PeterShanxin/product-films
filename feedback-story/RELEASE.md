# Titles, covers, platform copy and the three cuts

Nothing here is posted. Numbers are the 2026-12-04 snapshot (Star 4, 881
GitHub installer downloads). **Owner's decision, 2026-12-05:** a fifth star
arrived on 2026-12-05 02:25 (UTC+8); the film keeps 「仍然是四」 and every
description dates the count. Re-check the other items in
DATA_AND_EVIDENCE.md ("Rechecks before posting") first.

How these were chosen (Bilibili and Xiaohongshu searches, 2026-12-05):
indie-developer posts that do well are first person with one small, honest
number ("上架两个月后用户数到底有多少？", "开源 6 天，1k Star｜感谢每一位");
Xiaohongshu titles stay under 20 characters with a 「｜」 or an emoji, and
covers carry two or three lines of huge text with one number boxed in yellow;
Bilibili covers are 16:9 with 2–4 huge words in yellow or white on black
stroke; people looking for the product search 「实时字幕」「字幕翻译」「生肉」
「外语视频没字幕」. YouTube Shorts in this niche read the same way
("I Posted My Game for 30 Days… Still 10 Downloads 🥲").

## Covers (out/covers/)

| Cover | Size | Idea | Best for |
| --- | --- | --- | --- |
| `Cover1Contrast` | 3:4 | 881 次 against Star 4 → 「但真的有人在用！」 | Xiaohongshu: the number gap |
| `Cover2SelfStar` | 3:4 | Four stars, one circled → 「是我自己点的」 | Xiaohongshu: a meme |
| `Cover3Challenge` | 3:4 | 「挑战全网最忙的独立开发者」 over the real PR feed | Xiaohongshu / Bilibili vertical |
| `Cover4Island` | 3:4 | 「外语字幕 / 自动变中文」, the island and a plate over Sintel's face | Search traffic for the product |
| `Cover5Cat` | 3:4 | 「3 天 · 2 个版本 · 31 个 PR」 → 「Star 数量：仍然是 4」 with the deadpan cat | Xiaohongshu: the cat is the character |
| `Cover6BiliSelfStar` | 16:9 | 「我的软件只有 4 颗 Star」, the circled star, 「其中一颗是我自己点的」 | Bilibili feed |
| `Cover7BiliTally` | 16:9 | 3 天 / 2 个版本 / 31 个 PR against 「Starred 4」 and the cat: 「仍然是四。」 | Bilibili feed |

## Titles

Xiaohongshu (≤ 20 characters):

| # | Title | Cover |
| --- | --- | --- |
| X1 | 4 颗 Star，其中一颗是我自己点的 | 1 or 5 (not 2: the cover would repeat the title) |
| X2 | 谁懂啊，真的有人在用我做的软件！ | 2 |
| X3 | 3 天 2 个版本，Star 仍然是 4 🥲 | 2 |
| X4 | 外语字幕自动变中文｜我做的小工具 | 4 (for search) |

Bilibili:

| # | Title | Cover |
| --- | --- | --- |
| B1 | 用户在 App 里提了个建议，我 3 天发了 2 个版本，Star 仍然是 4｜独立开发日记 | 7 |
| B2 | 我的开源软件只有 4 颗 Star，其中一颗是我自己点的 | 6 |
| B3 | 独立开发者收到用户反馈后能有多疯狂？ | 7 or 3 |
| B4 | 3 天 31 个 PR，挑战全网最忙的独立开发者 | 3 |

YouTube Shorts (the cover is a frame; pick the 「4」 stop or the island):

| # | Title |
| --- | --- |
| Y1 | 31 PRs in 3 days. Still 4 GitHub stars 🥲 #indiedev #buildinpublic |
| Y2 | A real user sent feedback, so I shipped 2 releases in 3 days #shorts |
| Y3 | 3 天 31 个 PR，Star 仍然是 4 🥲 #独立开发 #shorts |

**Owner's choice (2026-12-05):** Xiaohongshu cover **Cover3Challenge**, with
the owner's own description (below). X1 pairs with it without repeating the
cover's words. Bilibili and YouTube copy follow the owner's tone; still
suggested: Bilibili **B1 + Cover7BiliTally** (Cover3Challenge for the
vertical slot), YouTube **Y1**.
Mark the AI-voice declaration each platform offers (Bilibili 「作者声明 ·
使用 AI 合成技术」, Xiaohongshu 「内容含 AI 合成」, YouTube "Altered or
synthetic content" is optional for an obviously cartoon voice).

## Descriptions

Files in `out/release/` (UTF-8 with BOM, CRLF):
`description.zh-CN.txt` (Xiaohongshu / Douyin), `description.bilibili.txt`,
`description.youtube.txt`.

### Xiaohongshu / Douyin

```
我做的字幕翻译软件「妙影」，GitHub 只有 4 颗 Star（其中一颗还是我自己点的🥲），但真的有人在用！

App 内反馈两周前才上线，就收到一条建议：想把翻译字幕拖到屏幕任意位置。刚好这几天有空，直接开干！！

✅ 最后当天就功能做好了
✅ 3 天发了 2 个版本、合了 31 个 PR
✅ 顺手做了「翻译岛」：加载、换语言、退出，全在这颗小药丸里

做完回头一看：这战绩，感觉都可以挑战一下全网最忙的独立开发者啦

也谢谢这位朋友提的建议~ 如果大家对妙影感兴趣的话也欢迎大家体验，所有反馈和建议我都会看的💪

下一个功能或者任何想法，欢迎评论区分享讨论 :) 

妙影 Meowcal Sub｜在 Windows 11 上本地识别并翻译屏幕字幕，免费开源
GitHub / Microsoft Store 搜「Meowcal Sub」


#独立开发 #独立开发者 #程序员日常 #开源软件 #Windows软件 #字幕翻译 #看剧神器 #效率工具
```

### Bilibili

```
我做的字幕翻译软件「妙影」，GitHub 只有 4 颗 Star（其中一颗还是我自己点的），但真的有人在用！

两周前我刚上线了 App 内反馈，12 月 2 日凌晨就收到一条建议：想把翻译字幕拖到屏幕任意位置，又不改动识别区域。刚好这几天有空，直接开干！当天就把功能做好了；接下来 3 天发了 v0.13.0 和 v0.14.0 两个版本、合了 31 个 PR，还顺手做了「翻译岛」：加载、换语言、退出，全在这颗小药丸里。

做完回头一看：这战绩，感觉都可以挑战一下全网最忙的独立开发者啦

也谢谢这位朋友提的建议~ 如果大家对妙影感兴趣的话，欢迎下载体验，所有反馈和建议我都会看的💪
下一个功能或者任何想法，欢迎评论区分享讨论 :)

妙影 Meowcal Sub：在 Windows 11 上本地识别并翻译屏幕字幕，免费开源
GitHub：github.com/PeterShanxin/Meowcal-Sub
Microsoft Store：搜「Meowcal Sub」

关于这个视频：画面、动画和配乐都是写代码做出来的，两个配音是本机合成的 AI 声音（小猫加了变声）。片中 Star 数为 12 月 4 日的数据。
画面中的电影：《Sintel》© Blender Foundation｜durian.blender.org，CC BY 3.0
```

### YouTube

```
My subtitle-translation app has 4 GitHub stars (one of them is mine 🥲), but real people are using it!

Two weeks after I added in-app feedback, a user asked to drag the translated subtitles anywhere on screen. I happened to have a few free days, so I went for it: the feature was done the same day, then 2 releases and 31 PRs in 3 days, plus a new Translation Island (loading, switching languages and exit, all in one little pill).

Looking back, that might be enough to challenge the busiest indie developer on the internet 😄

Thanks to that user for the suggestion! If Meowcal Sub sounds useful, give it a try. I read every piece of feedback 💪 Ideas for the next feature are welcome in the comments :)

Meowcal Sub (妙影) reads the subtitles on your Windows 11 screen and translates them on your PC. Free and open source.
GitHub: https://github.com/PeterShanxin/Meowcal-Sub
Microsoft Store: search "Meowcal Sub"

Star count as of 2026-12-04. Narration is AI-generated, in Chinese with captions.
Sintel © Blender Foundation | durian.blender.org (CC BY 3.0)
#indiedev #buildinpublic #opensource #shorts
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
