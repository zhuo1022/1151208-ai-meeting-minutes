import OpenAI from "openai";
import type { TranscriptionDiarized } from "openai/resources/audio/transcriptions";
import { toTraditional } from "@/lib/chinese";
import { describeError, logError } from "@/lib/errors";
import { connectDB } from "@/lib/mongodb";
import { getOpenAI } from "@/lib/openai";
import { getCurrentUser, unauthorized } from "@/lib/session";
import { saveRecording } from "@/lib/storage";
import { SUMMARY_MODEL, summarizeTranscript } from "@/lib/summarize";
import { Meeting } from "@/models/Meeting";
import {
  ACCEPTED_AUDIO_EXTENSIONS,
  MAX_AUDIO_BYTES,
  type MeetingNotes,
  type TranscribeResponse,
  type TranscriptSegment,
} from "@/types/transcription";

// 長音檔轉錄可能要跑好幾分鐘（部署到 Vercel 等平台時才有作用）
export const maxDuration = 300;

/** 預設用會分講者的模型；可用 OPENAI_TRANSCRIBE_MODEL 覆寫 */
const MODEL = process.env.OPENAI_TRANSCRIBE_MODEL || "gpt-4o-transcribe-diarize";

function fail(error: string, status: number) {
  return Response.json({ ok: false, error } satisfies TranscribeResponse, { status });
}

/**
 * POST /api/transcribe（需登入）
 * multipart/form-data：
 *   - file：音檔（必填）
 *   - language：ISO-639-1 語言代碼，例如 zh、en（選填，不填就自動偵測）
 * 流程：轉錄 → AI 整理摘要／重點／待辦 → 錄音檔存 Vercel Blob → 全部存進 MongoDB → 回傳
 */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail("請用 multipart/form-data 上傳檔案。", 400);
  }

  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return fail("沒有收到音檔。", 400);
  }
  if (file.size > MAX_AUDIO_BYTES) {
    return fail(`檔案太大（${(file.size / 1024 / 1024).toFixed(1)} MB），上限是 25 MB。`, 413);
  }
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!(ACCEPTED_AUDIO_EXTENSIONS as readonly string[]).includes(ext)) {
    return fail(`不支援的格式「.${ext}」，可用：${ACCEPTED_AUDIO_EXTENSIONS.join("、")}。`, 415);
  }

  const languageRaw = form.get("language");
  const language =
    typeof languageRaw === "string" && /^[a-z]{2}$/.test(languageRaw) ? languageRaw : undefined;

  // 第一步：轉錄
  let text: string;
  let durationSec: number | null = null;
  let segments: TranscriptSegment[];
  try {
    const openai = getOpenAI();
    if (MODEL.includes("diarize")) {
      const result = (await openai.audio.transcriptions.create({
        file,
        model: MODEL,
        response_format: "diarized_json",
        chunking_strategy: "auto", // 超過 30 秒的音檔必填
        ...(language && { language }),
      })) as TranscriptionDiarized;
      text = result.text;
      durationSec = result.duration ?? null;
      segments = result.segments.map((s) => ({
        speaker: s.speaker,
        start: s.start,
        end: s.end,
        text: s.text.trim(),
      }));
    } else {
      const result = await openai.audio.transcriptions.create({
        file,
        model: MODEL,
        response_format: "json",
        ...(language && { language }),
      });
      text = result.text;
      segments = [{ speaker: null, start: null, end: null, text: result.text }];
    }
  } catch (err) {
    logError("transcribe", err);
    const status =
      err instanceof OpenAI.APIError ? (err.status && err.status < 500 ? 400 : 502) : 500;
    return fail(describeError(err), status);
  }

  text = toTraditional(text);
  segments = segments.map((s) => ({ ...s, text: toTraditional(s.text) }));

  // 第二步：AI 整理成摘要／重點／待辦。失敗的話照樣存檔、回傳逐字稿
  let notes: MeetingNotes | null = null;
  let notesError: string | undefined;
  if (text.trim()) {
    try {
      notes = await summarizeTranscript(segments, text);
    } catch (err) {
      notesError = describeError(err);
      logError("transcribe:summarize", err);
    }
  } else {
    notesError = "逐字稿是空的，沒有可整理的內容。";
  }

  // 第三步：錄音檔存 Vercel Blob，再把全部結果存進 MongoDB。
  // 存檔失敗不影響這次回傳的內容，只是不會出現在歷史紀錄（前端會顯示 saveError）
  let meetingId: string | undefined;
  const saveErrors: string[] = [];

  let blob: { url: string; pathname: string } | null = null;
  try {
    blob = await saveRecording(user.id, file);
  } catch (err) {
    saveErrors.push(`錄音檔儲存失敗：${describeError(err)}`);
    logError("transcribe:blob", err);
  }

  try {
    await connectDB();
    const meeting = await Meeting.create({
      userId: user.id,
      title: file.name.replace(/\.[^.]+$/, "").slice(0, 200) || "未命名會議",
      durationSec: durationSec ?? undefined,
      language,
      audio: {
        fileName: file.name,
        contentType: file.type || undefined,
        sizeBytes: file.size,
        blobUrl: blob?.url,
        blobPathname: blob?.pathname,
      },
      transcript: { model: MODEL, fullText: text, segments },
      ai: notes ? { ...notes, model: SUMMARY_MODEL, generatedAt: new Date() } : undefined,
      status: notes ? "completed" : "transcribed",
      errorMessage: notesError,
    });
    meetingId = meeting._id.toString();
  } catch (err) {
    saveErrors.push(`會議紀錄儲存失敗：${describeError(err)}`);
    logError("transcribe:db", err);
  }

  return Response.json({
    ok: true,
    meetingId,
    fileName: file.name,
    sizeBytes: file.size,
    model: MODEL,
    language: language ?? null,
    durationSec,
    text,
    segments,
    notes,
    notesModel: SUMMARY_MODEL,
    ...(notesError && { notesError }),
    ...(saveErrors.length > 0 && { saveError: saveErrors.join("；") }),
  } satisfies TranscribeResponse);
}
