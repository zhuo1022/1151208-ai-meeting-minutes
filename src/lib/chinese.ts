import * as OpenCC from "opencc-js";

/**
 * 簡體 → 台灣繁體（含台灣慣用詞，例如「软件」→「軟體」）。
 * OpenAI 的轉錄模型對中文常輸出簡體，這裡統一轉成繁體。已經是繁體的文字基本上不會變動。
 */
const s2twp = OpenCC.Converter({ from: "cn", to: "twp" });

export function toTraditional(text: string): string {
  return s2twp(text);
}
