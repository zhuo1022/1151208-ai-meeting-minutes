import { unsealData } from "iron-session";
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, getSessionOptions, type SessionData } from "@/lib/session-config";

/** 不用登入就能看的頁面（首頁是介紹用的 landing page） */
const PUBLIC_PAGES = ["/", "/login", "/register"];
/** 登入後的工作台 */
const APP_HOME = "/app";

/**
 * 頁面層級的登入檢查：沒登入就導到 /login，已登入就不讓他再進登入／註冊頁。
 *
 * 注意：/api 不經過這裡（見下方 matcher）。
 * 有 proxy 時 Next 會把請求內容整個暫存一份，超過 10MB 會被默默截斷，錄音上傳就壞了。
 * 所以每支 API 都要自己檢查登入（getCurrentUser）。
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isPublic = PUBLIC_PAGES.includes(pathname);

  let loggedIn = false;
  const cookie = request.cookies.get(SESSION_COOKIE)?.value;
  if (cookie) {
    try {
      const { password, ttl } = getSessionOptions();
      const data = await unsealData<SessionData>(cookie, { password, ttl });
      loggedIn = Boolean(data.userId);
    } catch {
      loggedIn = false; // cookie 被竄改或過期
    }
  }

  if (!loggedIn && !isPublic) {
    const url = new URL("/login", request.url);
    if (pathname !== APP_HOME) url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  // 已登入的人不需要看介紹頁和登入／註冊頁，直接進工作台
  if (loggedIn && isPublic) {
    return NextResponse.redirect(new URL(APP_HOME, request.url));
  }
  return NextResponse.next();
}

export const config = {
  // 排除 API、Next 內部檔案、有副檔名的靜態檔
  matcher: ["/((?!api/|_next/|favicon\\.ico|.*\\.[^/]+$).*)"],
};
