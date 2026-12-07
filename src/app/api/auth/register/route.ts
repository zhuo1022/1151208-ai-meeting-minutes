import { logError } from "@/lib/errors";
import { connectDB } from "@/lib/mongodb";
import { hashPassword } from "@/lib/password";
import { getSession } from "@/lib/session";
import { User } from "@/models/User";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** POST /api/auth/register  { email, password, name } → 註冊並直接登入 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const name = typeof body?.name === "string" ? body.name.trim() : "";

  if (!EMAIL_RE.test(email)) return fail("Email 格式不正確。", 400);
  if (password.length < 8) return fail("密碼至少要 8 個字元。", 400);
  if (password.length > 128) return fail("密碼太長了。", 400);
  if (!name) return fail("請輸入名稱。", 400);
  if (name.length > 50) return fail("名稱最多 50 個字。", 400);

  try {
    await connectDB();
    if (await User.exists({ email })) return fail("這個 Email 已經註冊過了。", 409);

    const user = await User.create({ email, name, passwordHash: await hashPassword(password) });

    const session = await getSession();
    session.userId = user._id.toString();
    session.email = user.email;
    session.name = user.name;
    await session.save();

    return Response.json({ ok: true, user: { id: session.userId, email, name } });
  } catch (err) {
    // 兩個請求同時註冊同一個 Email 時，unique index 會擋下來
    if ((err as { code?: number })?.code === 11000) return fail("這個 Email 已經註冊過了。", 409);
    logError("register", err);
    return fail("註冊失敗，請稍後再試。", 500);
  }
}

function fail(error: string, status: number) {
  return Response.json({ ok: false, error }, { status });
}
