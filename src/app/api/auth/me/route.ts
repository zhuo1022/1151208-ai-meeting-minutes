import { getCurrentUser, unauthorized } from "@/lib/session";

/** GET /api/auth/me → 目前登入的使用者 */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  return Response.json({ ok: true, user });
}
