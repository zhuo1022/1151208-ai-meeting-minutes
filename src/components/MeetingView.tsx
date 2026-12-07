"use client";

import { useState, type ComponentType, type ReactNode, type SVGProps } from "react";
import {
  AlertIcon,
  CalendarIcon,
  CheckIcon,
  CopyIcon,
  ListCheckIcon,
  PlayIcon,
  SparkIcon,
  TranscriptIcon,
  UserIcon,
} from "@/components/icons";
import type { MeetingNotes, TranscriptSegment } from "@/types/transcription";

/** 上傳結果與歷史紀錄共用的顯示元件 */

export const CARD = "rounded-3xl border border-line bg-surface p-5 shadow-card sm:p-7";

/** 講者配色（底色／文字色），依出現順序分配 */
const SPEAKER_COLORS = [
  "bg-accent-soft text-accent-deep",
  "bg-sky-100 text-sky-800",
  "bg-emerald-100 text-emerald-800",
  "bg-amber-100 text-amber-800",
  "bg-violet-100 text-violet-800",
  "bg-stone-200 text-stone-700",
];

export function formatTime(sec: number | null) {
  if (sec == null) return "";
  const s = Math.floor(sec);
  const h = Math.floor(s / 3600);
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function formatSize(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.ceil(bytes / 1024)} KB`;
}

export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("zh-TW", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function SectionTitle({
  children,
  extra,
  icon: Icon,
}: {
  children: ReactNode;
  extra?: ReactNode;
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
}) {
  return (
    <div className="mb-4 flex items-center gap-2.5">
      {Icon && (
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
          <Icon className="h-4 w-4" />
        </span>
      )}
      <h2 className="text-base font-bold tracking-wide">{children}</h2>
      {extra != null && (
        <span className="rounded-full bg-paper px-2 py-0.5 text-xs font-medium text-muted">{extra}</span>
      )}
    </div>
  );
}

export function NotesView({ notes, notesError }: { notes: MeetingNotes | null; notesError?: string | null }) {
  if (!notes) {
    return (
      <section className={CARD}>
        <SectionTitle icon={SparkIcon}>AI 整理</SectionTitle>
        <p className="flex items-start gap-2 rounded-2xl bg-sand px-4 py-3 text-sm text-ink/80">
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <span>整理失敗：{notesError ?? "未知錯誤"}（逐字稿仍顯示在下方）</span>
        </p>
      </section>
    );
  }

  return (
    <div className="@container flex flex-col gap-5">
      {/* 摘要 */}
      <section className={`${CARD} relative overflow-hidden`}>
        <div className="absolute inset-y-0 left-0 w-1.5 bg-accent" />
        <SectionTitle icon={SparkIcon}>摘要</SectionTitle>
        <p className="font-serif text-[17px] leading-[1.9] font-semibold text-ink/90 sm:text-lg">{notes.summary}</p>
      </section>

      <div className="grid gap-5 @2xl:grid-cols-2">
        {/* 重點 */}
        <section className={CARD}>
          <SectionTitle icon={TranscriptIcon} extra={`${notes.keyPoints.length} 點`}>
            重點
          </SectionTitle>
          {notes.keyPoints.length ? (
            <ol className="flex flex-col gap-3.5">
              {notes.keyPoints.map((p, i) => (
                <li key={i} className="flex gap-3.5 leading-relaxed">
                  <span className="w-6 shrink-0 pt-px text-right font-serif text-lg leading-6 font-black text-accent/80">
                    {i + 1}
                  </span>
                  <span className="text-[15px]">{p}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-muted">沒有整理出重點。</p>
          )}
        </section>

        {/* 待辦 */}
        <section className={CARD}>
          <SectionTitle icon={ListCheckIcon} extra={`${notes.actionItems.length} 項`}>
            待辦事項
          </SectionTitle>
          {notes.actionItems.length ? (
            <ul className="flex flex-col gap-2.5">
              {notes.actionItems.map((a, i) => (
                <li key={i} className="flex gap-3 rounded-2xl border border-line bg-paper/50 p-3.5">
                  <span className="mt-0.5 h-5 w-5 shrink-0 rounded-md border-2 border-ink/25" />
                  <div className="flex min-w-0 flex-col gap-2">
                    <span className="text-[15px] leading-relaxed font-medium">{a.task}</span>
                    {(a.assignee || a.dueDate) && (
                      <span className="flex flex-wrap gap-1.5 text-xs">
                        {a.assignee && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-muted ring-1 ring-line">
                            <UserIcon className="h-3.5 w-3.5" />
                            {a.assignee}
                          </span>
                        )}
                        {a.dueDate && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-1 text-accent-deep">
                            <CalendarIcon className="h-3.5 w-3.5" />
                            {a.dueDate}
                          </span>
                        )}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">會議中沒有提到待辦事項。</p>
          )}
        </section>
      </div>
    </div>
  );
}

export function TranscriptView({
  segments,
  durationSec,
  onSeek,
}: {
  segments: TranscriptSegment[];
  durationSec: number | null;
  /** 有傳的話，點時間可以跳到錄音的那個位置 */
  onSeek?: (sec: number) => void;
}) {
  const [copied, setCopied] = useState(false);
  const speakers = Array.from(new Set(segments.map((s) => s.speaker).filter(Boolean) as string[]));
  const colorOf = (sp: string) => SPEAKER_COLORS[speakers.indexOf(sp) % SPEAKER_COLORS.length];

  async function copyText() {
    const text = segments
      .map((s) => (s.speaker ? `[${formatTime(s.start)}] ${s.speaker}：${s.text}` : s.text))
      .join("\n");
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <section className={CARD}>
      <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-3">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
          <TranscriptIcon className="h-4 w-4" />
        </span>
        <h2 className="text-base font-bold tracking-wide">逐字稿</h2>
        <div className="flex flex-wrap gap-1.5 text-xs text-muted">
          {durationSec != null && <span className="rounded-full bg-paper px-2 py-0.5">{formatTime(durationSec)}</span>}
          {speakers.length > 0 && <span className="rounded-full bg-paper px-2 py-0.5">{speakers.length} 位講者</span>}
          <span className="rounded-full bg-paper px-2 py-0.5">{segments.length} 段</span>
        </div>
        <button
          onClick={copyText}
          className={`ml-auto inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
            copied ? "border-emerald-300 bg-emerald-50 text-emerald-700" : "border-line hover:border-ink"
          }`}
        >
          {copied ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
          {copied ? "已複製" : "複製全文"}
        </button>
      </div>

      {/* 講者圖例 */}
      {speakers.length > 1 && (
        <div className="mb-5 flex flex-wrap gap-1.5">
          {speakers.map((sp) => (
            <span key={sp} className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${colorOf(sp)}`}>
              {sp}
            </span>
          ))}
        </div>
      )}

      <ol className="flex flex-col">
        {segments.map((s, i) => {
          // 同一位講者連續發言時，只在第一段顯示講者標籤
          const showSpeaker = s.speaker && s.speaker !== segments[i - 1]?.speaker;
          return (
            <li
              key={i}
              className={`group flex gap-3 rounded-xl px-1 py-2 transition hover:bg-paper/70 sm:gap-4 sm:px-2 ${
                showSpeaker && i > 0 ? "mt-3" : ""
              }`}
            >
              {s.start != null &&
                (onSeek ? (
                  <button
                    onClick={() => onSeek(s.start!)}
                    title="從這裡播放"
                    className="inline-flex h-6 w-14 shrink-0 items-center justify-end gap-1 font-mono text-xs text-faint transition hover:text-accent"
                  >
                    <PlayIcon className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
                    {formatTime(s.start)}
                  </button>
                ) : (
                  <span className="inline-flex h-6 w-11 shrink-0 items-center justify-end font-mono text-xs text-faint">
                    {formatTime(s.start)}
                  </span>
                ))}
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                {showSpeaker && (
                  <span className={`w-fit rounded-full px-2.5 py-0.5 text-xs font-semibold ${colorOf(s.speaker!)}`}>
                    {s.speaker}
                  </span>
                )}
                <p className="text-[15px] leading-[1.85] break-words whitespace-pre-wrap">{s.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** 讀 API 回應；401 就導去登入頁，回應不是 JSON 時丟出看得懂的錯誤 */
export async function readJson<T>(res: Response): Promise<T> {
  if (res.status === 401) {
    // 登入過期：整頁重新載入登入頁，順便清掉畫面上所有已登入的狀態
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = `/login?next=${encodeURIComponent(window.location.pathname)}`;
    throw new Error("請先登入。");
  }
  const raw = await res.text();
  try {
    return JSON.parse(raw) as T;
  } catch {
    throw new Error(`伺服器回應異常（HTTP ${res.status}），請看終端機的錯誤訊息。`);
  }
}
