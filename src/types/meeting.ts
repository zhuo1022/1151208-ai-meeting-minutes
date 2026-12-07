import type { MeetingNotes, TranscriptSegment } from "@/types/transcription";

/** GET /api/meetings 的每一筆（列表用，不含逐字稿） */
export type MeetingListItem = {
  id: string;
  title: string;
  createdAt: string;
  durationSec: number | null;
  status: string;
  summary: string | null; // 摘要（列表上顯示前幾行）
  actionItemCount: number;
  hasAudio: boolean;
};

export type MeetingListResponse =
  | { ok: true; meetings: MeetingListItem[]; page: number; totalPages: number; total: number }
  | { ok: false; error: string };

/** GET /api/meetings/[id] */
export type MeetingDetail = {
  id: string;
  title: string;
  createdAt: string;
  durationSec: number | null;
  language: string | null;
  status: string;
  errorMessage: string | null;
  audio: {
    fileName: string | null;
    contentType: string | null;
    sizeBytes: number | null;
    /** 錄音檔要透過這個網址播放／下載（會檢查登入與擁有者） */
    url: string;
  } | null;
  transcript: {
    model: string | null;
    text: string;
    segments: TranscriptSegment[];
  };
  notes: MeetingNotes | null;
  notesModel: string | null;
};

export type MeetingDetailResponse =
  | { ok: true; meeting: MeetingDetail }
  | { ok: false; error: string };
