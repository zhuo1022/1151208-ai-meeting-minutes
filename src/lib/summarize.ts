import { getOpenAI } from "@/lib/openai";
import type { MeetingNotes, TranscriptSegment } from "@/types/transcription";

export const SUMMARY_MODEL = process.env.OPENAI_SUMMARY_MODEL || "gpt-5.4-mini";

/** Structured Outputs 用的 JSON Schema（strict 模式：所有欄位都要列在 required） */
const NOTES_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["summary", "keyPoints", "actionItems"],
  properties: {
    summary: {
      type: "string",
      description: "會議摘要，3～6 句，說明會議目的、主要討論內容與結論。",
    },
    keyPoints: {
      type: "array",
      description: "會議重點，每點一句，依重要性排序。",
      items: { type: "string" },
    },
    actionItems: {
      type: "array",
      description: "會議中明確提到要去做的事；沒有就回傳空陣列。",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["task", "assignee", "dueDate"],
        properties: {
          task: { type: "string", description: "要做的事，用動詞開頭。" },
          assignee: {
            type: ["string", "null"],
            description: "負責人姓名或講者標籤；逐字稿沒提到就填 null。",
          },
          dueDate: {
            type: ["string", "null"],
            description: "期限，照會議中的說法（例如「下週三」「3月15日」）；沒提到就填 null。",
          },
        },
      },
    },
  },
} as const;

const INSTRUCTIONS = `你是專業的會議紀錄助理。根據使用者提供的會議逐字稿，整理出摘要、重點與待辦事項。
規則：
- 一律使用台灣繁體中文與台灣慣用詞輸出（專有名詞、英文術語保留原文）。
- 只根據逐字稿內容整理，不要推測或捏造沒有出現的資訊、人名或日期。
- 逐字稿是語音辨識結果，可能有錯字或斷句不自然，請依上下文理解原意。
- 講者以標籤（A、B…）表示時，若逐字稿中能看出真實姓名可以使用姓名，否則保留標籤。`;

function formatTime(sec: number) {
  const s = Math.floor(sec);
  const h = Math.floor(s / 3600);
  const mmss = `${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  return h > 0 ? `${h}:${mmss}` : mmss;
}

/** 把分段逐字稿組成給模型讀的文字：[mm:ss] 講者：內容 */
function buildTranscript(segments: TranscriptSegment[], fallbackText: string) {
  const hasMeta = segments.some((s) => s.speaker || s.start != null);
  if (!hasMeta) return fallbackText;
  return segments
    .map((s) => {
      const time = s.start != null ? `[${formatTime(s.start)}] ` : "";
      const speaker = s.speaker ? `${s.speaker}：` : "";
      return `${time}${speaker}${s.text}`;
    })
    .join("\n");
}

export async function summarizeTranscript(
  segments: TranscriptSegment[],
  fullText: string,
): Promise<MeetingNotes> {
  const openai = getOpenAI();
  const response = await openai.responses.create({
    model: SUMMARY_MODEL,
    instructions: INSTRUCTIONS,
    input: `以下是會議逐字稿：\n\n${buildTranscript(segments, fullText)}`,
    text: {
      format: {
        type: "json_schema",
        name: "meeting_notes",
        strict: true,
        schema: NOTES_SCHEMA,
      },
    },
  });

  const raw = response.output_text;
  if (!raw) throw new Error("AI 沒有回傳內容。");
  return JSON.parse(raw) as MeetingNotes;
}
