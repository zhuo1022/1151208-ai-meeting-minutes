import { logError } from "@/lib/errors";
import { connectDB } from "@/lib/mongodb";
import { verifyPassword } from "@/lib/password";
import { getSession } from "@/lib/session";
import { User } from "@/models/User";

/** POST /api/auth/login  { email, password } */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!email || !password) return fail("請輸入 Email 和密碼。", 400);

  try {
    await connectDB();
    const user = await User.findOne({ email }).select("+passwordHash");
    // 帳號不存在或密碼錯誤都回同一句話，避免被用來探測哪些 Email 有註冊
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return fail("Email 或密碼錯誤。", 401);
    }

    const session = await getSession();
    session.userId = user._id.toString();
    session.email = user.email;
    session.name = user.name;
    await session.save();

    return Response.json({
      ok: true,
      user: { id: session.userId, email: user.email, name: user.name },
    });
  } catch (err) {
    logError("login", err);
    return fail("登入失敗，請稍後再試。", 500);
  }
}

function fail(error: string, status: number) {
  return Response.json({ ok: false, error }, { status });
}
