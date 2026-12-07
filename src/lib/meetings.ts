import { isValidObjectId, Types } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { Meeting } from "@/models/Meeting";
import type { MeetingDetail, MeetingListItem } from "@/types/meeting";

/**
 * 會議資料存取層：所有查詢都強制帶 userId，確保每個人只拿得到自己的紀錄。
 * Route Handler 一律透過這裡讀資料，不要直接用 Meeting.find()。
 */

export async function listMeetings(userId: string, page: number, limit: number) {
  await connectDB();
  const filter = { userId: new Types.ObjectId(userId) };
  const [docs, total] = await Promise.all([
    Meeting.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select("title createdAt durationSec status ai.summary ai.actionItems audio.blobUrl")
      .lean(),
    Meeting.countDocuments(filter),
  ]);

  const meetings: MeetingListItem[] = docs.map((d) => ({
    id: d._id.toString(),
    title: d.title,
    createdAt: d.createdAt.toISOString(),
    durationSec: d.durationSec ?? null,
    status: d.status,
    summary: d.ai?.summary ?? null,
    actionItemCount: d.ai?.actionItems?.length ?? 0,
    hasAudio: Boolean(d.audio?.blobUrl),
  }));
  return { meetings, total, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

/** 找某個使用者的某一筆會議；不是他的或不存在都回傳 null */
export async function findOwnMeeting(userId: string, meetingId: string) {
  if (!isValidObjectId(meetingId)) return null;
  await connectDB();
  return Meeting.findOne({ _id: meetingId, userId: new Types.ObjectId(userId) }).lean();
}

type MeetingLean = NonNullable<Awaited<ReturnType<typeof findOwnMeeting>>>;

export function toMeetingDetail(d: MeetingLean): MeetingDetail {
  const id = d._id.toString();
  return {
    id,
    title: d.title,
    createdAt: d.createdAt.toISOString(),
    durationSec: d.durationSec ?? null,
    language: d.language ?? null,
    status: d.status,
    errorMessage: d.errorMessage ?? null,
    audio: d.audio?.blobUrl
      ? {
          fileName: d.audio.fileName ?? null,
          contentType: d.audio.contentType ?? null,
          sizeBytes: d.audio.sizeBytes ?? null,
          url: `/api/meetings/${id}/audio`,
        }
      : null,
    transcript: {
      model: d.transcript?.model ?? null,
      text: d.transcript?.fullText ?? "",
      segments: (d.transcript?.segments ?? []).map((s) => ({
        speaker: s.speaker ?? null,
        start: s.start ?? null,
        end: s.end ?? null,
        text: s.text,
      })),
    },
    notes: d.ai?.summary
      ? {
          summary: d.ai.summary,
          keyPoints: d.ai.keyPoints ?? [],
          actionItems: (d.ai.actionItems ?? []).map((a) => ({
            task: a.task,
            assignee: a.assignee ?? null,
            dueDate: a.dueDate ?? null,
          })),
        }
      : null,
    notesModel: d.ai?.model ?? null,
  };
}
