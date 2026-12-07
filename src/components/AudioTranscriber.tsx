"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Waveform } from "@/components/Brand";
import { AlertIcon, ArrowRightIcon, CheckIcon, FileAudioIcon, UploadIcon } from "@/components/icons";
import { CARD, NotesView, TranscriptView, formatSize, readJson } from "@/components/MeetingView";
import {
  ACCEPTED_AUDIO_EXTENSIONS,
  MAX_AUDIO_BYTES,
  type TranscribeResponse,
  type TranscribeSuccess,
} from "@/types/transcription";

const LANGUAGES = [
  { value: "", label: "自動偵測" },
  { value: "zh", label: "中文" },
  { value: "en", label: "English" },
  { value: "ja", label: "日本語" },
];

function validate(file: File): string | null {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!(ACCEPTED_AUDIO_EXTENSIONS as readonly string[]).includes(ext)) {
    return `不支援的格式「.${ext}」`;
  }
  if (file.size > MAX_AUDIO_BYTES) {
    return `檔案 ${formatSize(file.size)}，超過 25 MB 上限`;
  }
  return null;
}

export default function AudioTranscriber({ onSaved }: { onSaved?: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [language, setLanguage] = useState("");
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TranscribeSuccess | null>(null);

  // 轉錄中顯示經過秒數
  useEffect(() => {
    if (!loading) return;
    const started = Date.now();
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => clearInterval(id);
  }, [loading]);

  function pick(f: File | undefined | null) {
    if (!f) return;
    setResult(null);
    const msg = validate(f);
    setError(msg);
    setFile(msg ? null : f);
  }

  async function upload() {
    if (!file) return;
    setLoading(true);
    setElapsed(0);
    setError(null);
    setResult(null);
    try {
      const body = new FormData();
      body.append("file", file);
      if (language) body.append("language", language);
      const res = await fetch("/api/transcribe", { method: "POST", body });
      const data = await readJson<TranscribeResponse>(res);
      if (!data.ok) throw new Error(data.error);
      setResult(data);
      if (data.meetingId) onSaved?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "上傳失敗");
    } finally {
      setLoading(false);
    }
  }

  const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const ss = String(elapsed % 60).padStart(2, "0");

  return (
    <div className="flex flex-col gap-5">
      <section className={CARD}>
        {loading ? (
          /* 處理中 */
          <div className="flex flex-col items-center px-2 py-10 text-center sm:py-14">
            <div className="relative grid h-20 w-20 place-items-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-accent/15" />
              <span className="relative grid h-16 w-16 place-items-center rounded-full bg-accent text-white">
                <Waveform bars={5} className="h-6" barClassName="bg-white" />
              </span>
            </div>
            <p className="mt-6 font-serif text-xl font-bold">AI 正在聽你的會議…</p>
            <p className="mt-1.5 max-w-xs truncate text-sm text-muted">{file?.name}</p>
            <p className="mt-5 font-mono text-3xl font-semibold tabular-nums">
              {mm}:{ss}
            </p>
            <p className="mt-3 text-xs leading-relaxed text-faint">
              轉錄 → 整理摘要與待辦 → 存檔，通常需要 1～3 分鐘
              <br />
              請不要關閉或重新整理這個頁面
            </p>
          </div>
        ) : (
          <>
            {/* 上傳區 */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => inputRef.current?.click()}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                pick(e.dataTransfer.files[0]);
              }}
              className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 text-center transition outline-none focus-visible:ring-4 focus-visible:ring-accent/20 ${
                file ? "py-6" : "py-12 sm:py-14"
              } ${
                dragging
                  ? "scale-[1.01] border-accent bg-accent-soft"
                  : "border-line bg-paper/60 hover:border-ink/40 hover:bg-paper"
              }`}
            >
              {file ? (
                <div className="flex w-full max-w-md items-center gap-3 rounded-xl bg-surface p-3 text-left ring-1 ring-line">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-ink text-paper">
                    <FileAudioIcon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{file.name}</span>
                    <span className="block text-xs text-faint">{formatSize(file.size)}</span>
                  </span>
                  <span className="shrink-0 rounded-full px-3 py-1.5 text-xs font-medium text-muted ring-1 ring-line transition group-hover:text-ink">
                    更換
                  </span>
                </div>
              ) : (
                <>
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-accent text-white shadow-[0_10px_24px_-10px_var(--color-accent)] transition group-hover:-translate-y-0.5">
                    <UploadIcon className="h-6 w-6" />
                  </span>
                  <p className="mt-5 text-base font-semibold">
                    <span className="hidden sm:inline">把錄音檔拖到這裡，或</span>
                    <span className="text-accent underline-offset-4 group-hover:underline">選擇檔案</span>
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-faint">
                    {ACCEPTED_AUDIO_EXTENSIONS.join("・")}
                    <br className="sm:hidden" />
                    <span className="hidden sm:inline">　</span>最長約 23 分鐘・最大 25 MB
                  </p>
                </>
              )}
              <input
                ref={inputRef}
                type="file"
                accept={ACCEPTED_AUDIO_EXTENSIONS.map((e) => `.${e}`).join(",") + ",audio/*"}
                className="hidden"
                onChange={(e) => {
                  pick(e.target.files?.[0]);
                  e.target.value = ""; // 允許重選同一個檔案
                }}
              />
            </div>

            {/* 語言＋送出 */}
            <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                <span className="text-xs font-semibold tracking-wider text-faint">會議語言</span>
                <div role="radiogroup" aria-label="會議語言" className="flex flex-wrap gap-1.5">
                  {LANGUAGES.map((l) => (
                    <button
                      key={l.value}
                      type="button"
                      role="radio"
                      aria-checked={language === l.value}
                      onClick={() => setLanguage(l.value)}
                      className={`rounded-full px-3.5 py-1.5 text-sm transition ${
                        language === l.value
                          ? "bg-ink font-medium text-paper"
                          : "bg-paper text-muted ring-1 ring-line hover:text-ink"
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={upload}
                disabled={!file}
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_var(--color-accent)] transition hover:bg-accent-deep disabled:cursor-not-allowed disabled:bg-ink/15 disabled:text-ink/40 disabled:shadow-none sm:ml-auto"
              >
                開始轉錄
                <ArrowRightIcon className="h-4 w-4 transition group-enabled:group-hover:translate-x-0.5" />
              </button>
            </div>
          </>
        )}

        {error && (
          <p className="mt-5 flex items-start gap-2 rounded-2xl bg-accent-soft px-4 py-3 text-sm text-accent-deep">
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="break-words">{error}</span>
          </p>
        )}
      </section>

      {result?.meetingId && (
        <div className="flex flex-col gap-3 rounded-3xl bg-ink px-5 py-4 text-paper sm:flex-row sm:items-center sm:px-6">
          <span className="flex items-center gap-2.5 text-sm">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald-400 text-ink">
              <CheckIcon className="h-4 w-4" strokeWidth={2.4} />
            </span>
            完成！已存進你的歷史紀錄
          </span>
          <Link
            href={`/meetings/${result.meetingId}`}
            className="group inline-flex items-center justify-center gap-1.5 rounded-full bg-paper px-4 py-2 text-sm font-semibold text-ink transition hover:bg-white sm:ml-auto"
          >
            查看完整紀錄與錄音
            <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </Link>
        </div>
      )}
      {result?.saveError && (
        <p className="flex items-start gap-2 rounded-2xl bg-sand px-4 py-3 text-sm text-ink/80">
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <span className="break-words">{result.saveError}</span>
        </p>
      )}

      {result && (
        <>
          <NotesView notes={result.notes} notesError={result.notesError} />
          <TranscriptView segments={result.segments} durationSec={result.durationSec} />
        </>
      )}
    </div>
  );
}
