# Data and evidence

Every number and date the film shows or says, where it comes from, and what it
does not mean. Checked 2026-12-05 (UTC+8). Machine-readable copies:
[`data/adoption.json`](data/adoption.json), [`data/prs.json`](data/prs.json).

## What the film claims

| Claim (screen or voice) | Source | Value and date | Limits |
| --- | --- | --- | --- |
| 「GitHub 安装包下载 881 次」 | Adoption dashboard, GitHub Releases query | 881 installer downloads across 27 stable releases, snapshot 2026-12-04 14:27 UTC | Download events, not people. Includes repeat downloads, the in-app updater fetching new installers, the developer's own test installs and possible bots. v0.8.6 has an unexplained 307-download spike; it is not removed. Counts only installer binaries; raw GitHub asset totals (including `latest.json`, signatures, Core archives) are much higher and are not used. |
| 「微软商店 · 每天都有设备在用」, bars 5 1 2 5 3 3 1 1 3 1 4 | Partner Center `dailyActiveDevices`, via the dashboard and the long-term backup page | One or more active devices on every reported day from 2026-11-22 to 2026-12-02 (11 days), max 5 | Devices, not people; never summed across days. Days with 1 device could be the developer's own device; the reports cannot tell. Data lags: the newest day was 2026-12-02 when queried on 2026-12-03. |
| 「我做的软件，真的有人在用」 | The two rows above plus issue #371 | — | The strongest proof is #371 itself: a real person used the app and sent feedback from it. |
| GitHub Star 4, Watch 0, Fork 0 | GitHub API `repos/PeterShanxin/Meowcal-Sub` | 4 / 0 / 0 on 2026-12-05 | Re-check before publishing; update the film if it changed. |
| 「其中一颗，还是开发者自己点的」 | GitHub stargazers API | The first star (2026-09-22) is `PeterShanxin` | The other three stargazers are not shown or named. |
| Issue card #371 | [Issue #371](https://github.com/PeterShanxin/Meowcal-Sub/issues/371) | Opened 2026-12-01 17:09 UTC (2026-12-02 01:09 UTC+8) by the app's feedback form, label `source:app`, app 0.12.1 | Shown: title, public body, label, app version, OS. Not shown: the feedback reference id and the encrypted-diagnostics link. The reporter is not identified or contacted. The issue text is in English; the voice paraphrases it in Chinese. |
| 「反馈凌晨一点送达，当晚功能合并」 | Issue timestamp; [PR #381](https://github.com/PeterShanxin/Meowcal-Sub/pull/381) | Feedback 01:09, #381 merged 19:09 on 2026-12-02 (UTC+8) | UTC+8 is the developer's commit time zone. |
| 「v0.13 发布」 | GitHub release v0.13.0 | Published 2026-12-03 11:33 UTC (19:33 UTC+8) | — |
| 「第三天，v0.14 也来了」 | [PR #411](https://github.com/PeterShanxin/Meowcal-Sub/pull/411) and `docs/releases/v0.14.0.md` | Release prepared and merged 2026-12-04 22:55 UTC+8 (the third day); published as a GitHub release 2026-12-05 13:33 UTC+8 | Verified published on 2026-12-05. Store availability follows certification. |
| 「App 里的反馈功能，两周前才刚上线」 | [v0.11.0 release notes](https://github.com/PeterShanxin/Meowcal-Sub/releases/tag/v0.11.0), PR #342 | In-app feedback ("Send a report from the app") shipped in v0.11.0, published 2026-11-20; #371 arrived 2026-12-02 01:09 UTC+8 | 12 days, said as 「两周前」. The film does not claim #371 was the first report. |
| 「3 天，2 个版本，31 个 PR」 | `gh pr list` (merged, author PeterShanxin) | 31 PRs merged between the feedback (2026-12-01 17:09 UTC) and the v0.14.0 release PR (2026-12-04 14:55 UTC); 91 non-merge commits on `main` | Excludes 2 Dependabot PRs. Includes dependency, docs and release PRs, and work done with coding agents under the developer's account. The film does not claim hours worked or hand-written code. "3 天" = 2 Dec to 4 Dec. |
| PR feed rows | `data/prs.json` | Real titles and numbers, merge times shown in UTC+8 | Montage speed is not real time. |
| Island states and strings | `src/i18n/overlay-messages.ts`, `src/scripts/translation-island.ts`, `overlay-island.css`, `island-motion.ts` at v0.14.0 prep | 「正在加载翻译模型…」, 「正在等待字幕…」, 「翻译已停止，妙影仍在后台运行」, picker labels, spring stiffness 380 / damping 27 | Drawn from the app's own values; see README "Product accuracy". |

## Challenge framing

「挑战全网最忙的独立开发者」 is a joke made looking back at these three days (the work happened because the developer had free days, not as a challenge), not a measured
ranking and not a promise of future pace. The film shows only real counts.

## Rechecks before posting

1. `gh release view v0.14.0` shows a published release.
2. Star count still 4 (else change 「仍然是四」 and the covers).
3. The Store listing is live for v0.14.0, or the end card's Store mark stays
   as the channel (it has carried earlier versions).
