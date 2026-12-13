// Translate the drama's punchline with the app's own model and prompt templates (src-tauri/src/llm/prompt_router.rs, no context),
// HY-MT1.5-1.8B Q4_K_M on the app's llama-server; sampling as core/src/completion.rs. Three runs per language.
// usage: node feedback-sequel/scripts/translate.mjs <port of the running llama-server>
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const port = process.argv[2];
const SRC = "그거 내 후라이드 치킨이었어!!";
const T = [["zh-Hans", "中文", "Chinese"], ["en", "英语", "English"], ["ja", "日语", "Japanese"], ["fr", "法语", "French"], ["es", "西班牙语", "Spanish"], ["de", "德语", "German"], ["ru", "俄语", "Russian"], ["ar", "阿拉伯语", "Arabic"], ["th", "泰语", "Thai"], ["hi", "印地语", "Hindi"], ["vi", "越南语", "Vietnamese"], ["yue", "粤语", "Cantonese"], ["zh-Hant", "繁体中文", "Traditional Chinese"], ["it", "意大利语", "Italian"], ["pt", "葡萄牙语", "Portuguese"], ["tr", "土耳其语", "Turkish"], ["id", "印尼语", "Indonesian"], ["he", "希伯来语", "Hebrew"], ["bo", "藏语", "Tibetan"]];
const out = {};
for (const [tag, zh, en] of T) {
  const zhFam = tag.startsWith("zh") || tag === "yue";
  const prompt = zhFam ? `将以下文本翻译为${zh}，注意只需要输出翻译后的结果，不要额外解释：\n\n${SRC}` : `Translate the following segment into ${en}, without additional explanation.\n\n${SRC}`;
  out[tag] = { zh, runs: [] };
  for (let i = 0; i < 3; i++) {
    const r = await fetch(`http://127.0.0.1:${port}/v1/chat/completions`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: [{ role: "user", content: prompt }], temperature: 0, seed: i, top_k: 20, top_p: 0.6, repeat_penalty: 1.05, max_tokens: 120, stream: false }) });
    out[tag].runs.push((await r.json()).choices[0].message.content.trim());
  }
}
fs.writeFileSync(fileURLToPath(new URL("../translations/chicken-langs.json", import.meta.url)), JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
