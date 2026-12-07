/** 前後端共用：/api/transcribe 的回傳格式 */

export type TranscriptSegment = {
  speaker: string | null; // 講者標籤，例如 "A"、"B"；模型不支援分講者時為 null
  start: number | null; // 秒
  end: number | null; // 秒
  text: string;
};

export type ActionItem = {
  task: string;
  assignee: string | null; // 負責人（逐字稿沒提到就是 null）
  dueDate: string | null; // 期限，照會議中的說法，例如「下週三」「3/15」
};

/** AI 整理結果 */
export type MeetingNotes = {
  summary: string;
  keyPoints: string[];
  actionItems: ActionItem[];
};

export type TranscribeSuccess = {
  ok: true;
  /** 存進 MongoDB 的會議 id；存檔失敗時沒有（原因見 saveError） */
  meetingId?: string;
  saveError?: string;
  fileName: string;
  sizeBytes: number;
  model: string;
  language: string | null;
  durationSec: number | null;
  text: string; // 完整逐字稿
  segments: TranscriptSegment[];
  /** AI 整理；整理失敗時為 null，原因見 notesError（逐字稿仍會回傳） */
  notes: MeetingNotes | null;
  notesModel: string;
  notesError?: string;
};

export type TranscribeError = {
  ok: false;
  error: string;
};

export type TranscribeResponse = TranscribeSuccess | TranscribeError;

/** OpenAI 語音轉文字的單檔上限 */
export const MAX_AUDIO_BYTES = 25 * 1024 * 1024;
export const ACCEPTED_AUDIO_EXTENSIONS = [
  "flac",
  "mp3",
  "mp4",
  "mpeg",
  "mpga",
  "m4a",
  "ogg",
  "wav",
  "webm",
] as const;
