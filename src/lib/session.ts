import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { getSessionOptions, type SessionData } from "@/lib/session-config";

/** 讀寫目前請求的登入 session（Route Handler 用） */
export async function getSession() {
  return getIronSession<SessionData>(await cookies(), getSessionOptions());
}

export type CurrentUser = { id: string; email: string; name: string };

/** 取得目前登入的使用者；沒登入回傳 null */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await getSession();
  if (!session.userId || !session.email) return null;
  return { id: session.userId, email: session.email, name: session.name ?? "" };
}

/** API 共用的「請先登入」回應 */
export function unauthorized() {
  return Response.json({ ok: false, error: "請先登入。" }, { status: 401 });
}
