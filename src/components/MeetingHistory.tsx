"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertIcon, ClockIcon, ListCheckIcon, MicIcon, PlayIcon } from "@/components/icons";
import { CARD, formatTime, readJson } from "@/components/MeetingView";

/** 日期拆成「月日」和「時間」顯示 */
function splitDate(iso: string) {
  const d = new Date(iso);
  return {
    month: d.toLocaleString("zh-TW", { month: "numeric" }),
    day: d.getDate(),
    time: d.toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit", hour12: false }),
  };
}
import type { MeetingListItem, MeetingListResponse } from "@/types/meeting";

type ListData = { meetings: MeetingListItem[]; totalPages: number; total: number };

/** 歷史會議列表；refreshKey 改變時重新讀取（上傳完成後用） */
export default function MeetingHistory({ refreshKey = 0 }: { refreshKey?: number }) {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ListData | null>(null);
  const [error, setError] = useState<string | null>(null);
  // 目前畫面上的資料是哪一次請求的結果；跟最新的請求不同就代表讀取中
  const requestKey = `${page}:${refreshKey}`;
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/meetings?page=${page}&limit=10`, { cache: "no-store" })
      .then((res) => readJson<MeetingListResponse>(res))
      .then((json) => {
        if (cancelled) return;
        if (!json.ok) throw new Error(json.error);
        setData({ meetings: json.meetings, totalPages: json.totalPages, total: json.total });
        setError(null);
      })
      .catch((err) => !cancelled && setError(err instanceof Error ? err.message : "讀取失敗"))
      .finally(() => !cancelled && setLoadedKey(requestKey));
    return () => {
      cancelled = true;
    };
  }, [page, requestKey]);

  return (
    <section className={`${CARD} !p-0`}>
      <div className="flex items-center gap-2.5 border-b border-line px-5 py-4 sm:px-6">
        <h2 className="font-serif text-lg font-bold">歷史紀錄</h2>
        {data && <span className="rounded-full bg-paper px-2 py-0.5 text-xs font-medium text-muted">{data.total}</span>}
        {loading && data && (
          <span className="ml-auto h-4 w-4 animate-spin rounded-full border-2 border-line border-t-accent" />
        )}
      </div>

      <div className="p-2 sm:p-3">
        {error && (
          <p className="m-2 flex items-start gap-2 rounded-2xl bg-accent-soft px-4 py-3 text-sm text-accent-deep">
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </p>
        )}

        {/* 第一次讀取的骨架畫面 */}
        {!data && !error && (
          <ul className="flex flex-col gap-1" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <li key={i} className="flex gap-3 p-3">
                <span className="h-12 w-12 shrink-0 animate-pulse rounded-xl bg-paper" />
                <span className="flex flex-1 flex-col gap-2 pt-1">
                  <span className="h-3.5 w-2/3 animate-pulse rounded bg-paper" />
                  <span className="h-3 w-full animate-pulse rounded bg-paper" />
                </span>
              </li>
            ))}
          </ul>
        )}

        {data && data.meetings.length === 0 && (
          <div className="flex flex-col items-center px-4 py-10 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-paper text-faint">
              <MicIcon className="h-6 w-6" />
            </span>
            <p className="mt-4 text-sm font-medium">還沒有會議紀錄</p>
            <p className="mt-1 text-xs text-faint">上傳第一段錄音，結果會自動存在這裡。</p>
          </div>
        )}

        {data && data.meetings.length > 0 && (
          <ul className={`flex flex-col gap-0.5 transition ${loading ? "opacity-50" : ""}`}>
            {data.meetings.map((m) => {
              const d = splitDate(m.createdAt);
              return (
                <li key={m.id}>
                  <Link
                    href={`/meetings/${m.id}`}
                    className="group flex gap-3 rounded-2xl p-3 transition hover:bg-paper"
                  >
                    <span className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl border border-line bg-surface leading-none transition group-hover:border-accent/40">
                      <span className="text-[10px] text-faint">{d.month}</span>
                      <span className="mt-0.5 font-serif text-lg font-black">{d.day}</span>
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="flex items-baseline gap-2">
                        <span className="truncate text-sm font-semibold group-hover:text-accent">{m.title}</span>
                        <span className="ml-auto shrink-0 font-mono text-[11px] text-faint">{d.time}</span>
                      </span>
                      {m.summary && <span className="line-clamp-2 text-xs leading-relaxed text-muted">{m.summary}</span>}
                      <span className="mt-0.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-faint">
                        {m.durationSec != null && (
                          <span className="inline-flex items-center gap-1">
                            <ClockIcon className="h-3 w-3" />
                            {formatTime(m.durationSec)}
                          </span>
                        )}
                        {m.actionItemCount > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <ListCheckIcon className="h-3 w-3" />
                            {m.actionItemCount} 項待辦
                          </span>
                        )}
                        {m.hasAudio && (
                          <span className="inline-flex items-center gap-1">
                            <PlayIcon className="h-3 w-3" />
                            錄音
                          </span>
                        )}
                        {m.status !== "completed" && <span className="text-accent">AI 整理未完成</span>}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-line px-5 py-3 text-sm sm:px-6">
          <button
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-full px-3 py-1.5 text-muted transition hover:bg-paper hover:text-ink disabled:pointer-events-none disabled:opacity-30"
          >
            ← 上一頁
          </button>
          <span className="font-mono text-xs text-faint">
            {page} / {data.totalPages}
          </span>
          <button
            disabled={page >= data.totalPages || loading}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-full px-3 py-1.5 text-muted transition hover:bg-paper hover:text-ink disabled:pointer-events-none disabled:opacity-30"
          >
            下一頁 →
          </button>
        </div>
      )}
    </section>
  );
}
