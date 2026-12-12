import type { Scene } from "../../launch-15s/src/film/scenes";
import { HERO, MONTAGE } from "../../launch-15s/src/film/scenes";

// One film, two cuts. The cut is chosen when the bundle is built:
// REMOTION_LOCALE=zh renders the cut for Chinese viewers.
export const ZH = process.env.REMOTION_LOCALE === "zh";
export const LANG = ZH ? "zh-CN" : "en-US";

// This film has its own backdrops (public/scenes/photo); launch-15s's scene names
// map onto them.
const FRESH: Record<string, string> = { harbor: "ferry", neon: "rain", paris: "alley", lantern: "overpass", coast: "plaza", stars: "aurora", sakura: "blossom", deep: "cenote", golden: "dawn" };
const fresh = (s: Scene): Scene => ({ ...s, backdrop: FRESH[s.backdrop] ?? s.backdrop });

const scene = (backdrop: string, source: string, target: string, from: string, to: string): Scene => ({
  backdrop,
  source,
  target,
  plate: "dark",
  lines: [{ source: from, translation: to }],
});

// The English cut reuses launch-15s's reviewed pairs and skips its light-plate
// scene. The Chinese cut reads the same pictures into Chinese, then turns the
// pair around once.
const EN_RELAY: readonly Scene[] = [0, 1, 2, 3, 5, 6, 7, 9].map((i) => MONTAGE[i]);
const ZH_HERO = scene("harbor", "ja-JP", "zh-CN", HERO.lines[0].source, "末班渡轮在日出前出发。");
const ZH_RELAY: readonly Scene[] = [
  scene("neon", "ko-KR", "zh-CN", MONTAGE[0].lines[0].source, "我们还能再见面吗？"),
  scene("paris", "fr-FR", "zh-CN", MONTAGE[1].lines[0].source, "别回头。快跑！"),
  scene("coast", "es-ES", "zh-CN", MONTAGE[3].lines[0].source, "现在还不算太晚。"),
  MONTAGE[5],
  scene("sakura", "en-US", "zh-CN", MONTAGE[6].lines[0].source, "在樱花树下等我。"),
  scene("deep", "en-US", "zh-CN", MONTAGE[7].lines[0].source, "屏住呼吸，潜下去。"),
  MONTAGE[2],
  scene("golden", "en-US", "zh-CN", MONTAGE[9].lines[0].source, "一切从这里开始。"),
];

export const HERO_SCENE: Scene = fresh(ZH ? ZH_HERO : HERO);
export const RELAY: readonly Scene[] = (ZH ? ZH_RELAY : EN_RELAY).map(fresh);

// Language names as the app's picker shows them (src/ui/languages.ts and, for
// the Chinese interface, src/i18n/en-zh.json).
export const LANGUAGE_NAME: Record<string, string> = ZH
  ? { "zh-CN": "简体中文", "ja-JP": "日语", "ko-KR": "韩语", "en-US": "英语（美国）", "es-ES": "西班牙语", "fr-FR": "法语", "de-DE": "德语" }
  : { "zh-CN": "Chinese (Simplified)", "ja-JP": "Japanese", "ko-KR": "Korean", "en-US": "English (US)", "es-ES": "Spanish", "fr-FR": "French", "de-DE": "German" };

export const COPY = ZH
  ? {
      question: "字幕看不懂？",
      // selector.draw and selector.start in src/i18n/overlay-messages.ts.
      draw: "拖动框选一行字幕",
      confirm: "确认并开始",
      claims: ["AI 翻译。", "跟着向导就装好。", "8 种语言。", "完全免费。"],
      name: "Meowcal Sub · 妙影",
      tagline: "把屏幕上已有的字幕，翻译成你想读的语言。",
      nowOn: "现已登陆",
    }
  : {
      question: "Can\u2019t read the subtitles?",
      draw: "Drag across one line of subtitles",
      confirm: "Confirm and start",
      claims: ["AI translation.", "Guided setup.", "8 languages.", "Free."],
      name: "Meowcal Sub",
      tagline: "Translate the subtitles already on your screen.",
      nowOn: "Now on",
    };
// Inside the PC, one small translation per beat: a word in another language
// on top, the viewer's language under it.
export const WORDS: readonly { lang: string; source: string; target: string }[] = [
  { lang: "ja-JP", source: "ありがとう", target: ZH ? "谢谢" : "Thank you" },
  { lang: "ko-KR", source: "사랑해", target: ZH ? "我爱你" : "I love you" },
  { lang: "fr-FR", source: "Bonjour", target: ZH ? "你好" : "Hello" },
  { lang: "de-DE", source: "Willkommen", target: ZH ? "欢迎" : "Welcome" },
];