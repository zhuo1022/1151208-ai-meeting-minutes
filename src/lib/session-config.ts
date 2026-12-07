import type { SessionOptions } from "iron-session";

/** 加密 cookie 裡存的登入資訊 */
export type SessionData = {
  userId?: string;
  email?: string;
  name?: string;
};

export const SESSION_COOKIE = "amm_session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 天

/**
 * 這個檔案不 import next/headers，所以 proxy.ts 也能用。
 * 金鑰讀 .env.local 的 SESSION_PASSWORD（至少 32 字元）。
 */
export function getSessionOptions(): SessionOptions {
  const password = process.env.SESSION_PASSWORD;
  if (!password || password.length < 32) {
    throw new Error("缺少環境變數 SESSION_PASSWORD（至少 32 字元），請在 .env.local 設定。");
  }
  return {
    cookieName: SESSION_COOKIE,
    password,
    ttl: MAX_AGE,
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: MAX_AGE,
    },
  };
}
