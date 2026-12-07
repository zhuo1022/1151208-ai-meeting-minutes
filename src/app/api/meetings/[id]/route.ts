import { logError } from "@/lib/errors";
import { findOwnMeeting, toMeetingDetail } from "@/lib/meetings";
import { getCurrentUser, unauthorized } from "@/lib/session";
import type { MeetingDetailResponse } from "@/types/meeting";

/** GET /api/meetings/[id] → 單筆會議的完整內容（只能讀自己的） */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const { id } = await params;

  try {
    const meeting = await findOwnMeeting(user.id, id);
    // 別人的紀錄也回 404，不透露這筆資料存在
    if (!meeting) {
      return Response.json({ ok: false, error: "找不到這筆會議紀錄。" } satisfies MeetingDetailResponse, {
        status: 404,
      });
    }
    return Response.json({ ok: true, meeting: toMeetingDetail(meeting) } satisfies MeetingDetailResponse);
  } catch (err) {
    logError("meetings:detail", err);
    return Response.json({ ok: false, error: "讀取會議紀錄失敗。" } satisfies MeetingDetailResponse, {
      status: 500,
    });
  }
}
