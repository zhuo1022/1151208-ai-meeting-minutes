import OpenAI from "openai";

/** 把錯誤轉成給使用者看的訊息 */
export function describeError(err: unknown): string {
  if (err instanceof OpenAI.APIError) return `OpenAI 錯誤（${err.status ?? "?"}）：${err.message}`;
  if (err instanceof Error) return err.message;
  return String(err);
}

/**
 * 直接寫 stderr，不經過 console.error。
 * Next dev 會攔截 console.error，遇到錯誤時會用 SWC 產生程式碼片段；
 * 我們用的是 WASM 版 SWC，那一步會自己丟例外，導致回應變成空白的 500。
 */
export function logError(label: string, err: unknown) {
  try {
    const detail = err instanceof Error ? (err.stack ?? err.message) : String(err);
    process.stderr.write(`[${label}] ${detail}\n`);
  } catch {
    // 記錄失敗也不能影響回應
  }
}
