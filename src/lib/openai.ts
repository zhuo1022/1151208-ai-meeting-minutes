import OpenAI from "openai";

let client: OpenAI | null = null;

/** 取得 OpenAI client（只能在伺服器端使用，金鑰讀 .env.local 的 OPENAI_API_KEY） */
export function getOpenAI(): OpenAI {
  if (client) return client;
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("缺少環境變數 OPENAI_API_KEY，請在 .env.local 設定。");
  }
  client = new OpenAI({ apiKey });
  return client;
}
