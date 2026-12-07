import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

/** 會議處理狀態 */
export const MEETING_STATUSES = [
  "draft", // 剛建立，還沒有逐字稿
  "transcribing", // 語音轉文字中
  "transcribed", // 逐字稿完成，但 AI 整理失敗或還沒做（見 errorMessage）
  "summarizing", // AI 整理中
  "completed", // 全部完成
  "failed", // 失敗（見 errorMessage）
] as const;

/** 與會者 */
const ParticipantSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, trim: true }, // 例：主持人、PM、客戶
    email: { type: String, trim: true, lowercase: true },
  },
  { _id: false },
);

/** 逐字稿的一段（含講者與時間軸），單位：秒 */
const TranscriptSegmentSchema = new Schema(
  {
    speaker: { type: String, trim: true }, // 講者標籤，例如 "A"
    start: { type: Number, min: 0 },
    end: { type: Number, min: 0 },
    text: { type: String, required: true },
  },
  { _id: false },
);

/** 待辦事項 */
const ActionItemSchema = new Schema(
  {
    task: { type: String, required: true, trim: true },
    assignee: { type: String, trim: true },
    dueDate: { type: String, trim: true }, // 照會議中的說法，例如「下週三」「3/15」
    done: { type: Boolean, default: false },
  },
  { _id: true },
);

/** AI 整理結果 */
const AiResultSchema = new Schema(
  {
    summary: { type: String }, // 會議摘要
    keyPoints: { type: [String], default: undefined }, // 重點
    actionItems: { type: [ActionItemSchema], default: undefined }, // 待辦
    // 以下是預留欄位，之後要 AI 多整理什麼可以直接用
    decisions: { type: [String], default: undefined }, // 決議事項
    topics: { type: [String], default: undefined }, // 討論主題／關鍵字
    openQuestions: { type: [String], default: undefined }, // 未決問題
    model: { type: String }, // 產生用的 AI 模型
    generatedAt: { type: Date },
  },
  { _id: false },
);

const MeetingSchema = new Schema(
  {
    /** 這筆紀錄屬於哪個使用者；所有查詢都必須帶這個條件 */
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },

    title: { type: String, required: true, trim: true, maxlength: 200 },
    meetingDate: { type: Date, default: Date.now },
    durationSec: { type: Number, min: 0 }, // 會議長度（秒）
    language: { type: String }, // ISO-639-1；null 代表自動偵測
    participants: { type: [ParticipantSchema], default: [] },
    tags: { type: [String], default: [] },

    /** 錄音檔（存在 Vercel Blob，private；只能透過 /api/meetings/[id]/audio 取得） */
    audio: {
      fileName: String, // 使用者上傳時的原始檔名
      contentType: String,
      sizeBytes: Number,
      blobUrl: String, // Blob 的網址（private，直接開會被拒絕）
      blobPathname: String,
    },

    /** 完整逐字稿 */
    transcript: {
      model: String, // 轉錄用的模型
      fullText: { type: String, default: "" }, // 完整純文字（搜尋、丟給 AI 用）
      segments: { type: [TranscriptSegmentSchema], default: [] }, // 分段＋講者＋時間
    },

    /** AI 整理出來的內容 */
    ai: { type: AiResultSchema },

    status: { type: String, enum: MEETING_STATUSES, default: "draft" },
    errorMessage: { type: String },
  },
  {
    timestamps: true, // createdAt / updatedAt
  },
);

// 列出某個使用者的會議（依時間新到舊）
MeetingSchema.index({ userId: 1, createdAt: -1 });
// 全文搜尋標題與逐字稿。
// MongoDB 預設會把文件的 `language` 欄位當成斷詞語言，但它不支援 zh，寫入會失敗，
// 所以改讀一個不存在的欄位，並關掉斷詞（MongoDB 本來就不支援中文斷詞）。
MeetingSchema.index(
  { title: "text", "transcript.fullText": "text" },
  { name: "meeting_text", default_language: "none", language_override: "textSearchLanguage" },
);

export type MeetingDoc = InferSchemaType<typeof MeetingSchema>;
export type MeetingStatus = (typeof MEETING_STATUSES)[number];

// hot reload 時避免 OverwriteModelError
export const Meeting: Model<MeetingDoc> =
  (models.Meeting as Model<MeetingDoc>) || model<MeetingDoc>("Meeting", MeetingSchema);
