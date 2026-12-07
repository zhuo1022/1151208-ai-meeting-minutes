import { logError } from "@/lib/errors";
import { listMeetings } from "@/lib/meetings";
import { getCurrentUser, unauthorized } from "@/lib/session";
import type { MeetingListResponse } from "@/types/meeting";

/**
 * GET /api/meetings?page=1&limit=20
 * 目前登入使用者自己的會議紀錄（新到舊），不含逐字稿全文。
 */
export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const params = new URL(request.url).searchParams;
  const page = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(params.get("limit") ?? "20", 10) || 20));

  try {
    const { meetings, total, totalPages } = await listMeetings(user.id, page, limit);
    return Response.json({ ok: true, meetings, page, total, totalPages } satisfies MeetingListResponse);
  } catch (err) {
    logError("meetings:list", err);
    return Response.json(
      { ok: false, error: "讀取會議紀錄失敗。" } satisfies MeetingListResponse,
      { status: 500 },
    );
  }
}
