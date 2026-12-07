"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AlertIcon, ArrowLeftIcon, CalendarIcon, ClockIcon, DownloadIcon, FileAudioIcon } from "@/components/icons";
import {
  NotesView,
  TranscriptView,
  formatDateTime,
  formatSize,
  formatTime,
  readJson,
} from "@/components/MeetingView";
import type { MeetingDetail, MeetingDetailResponse } from "@/types/meeting";

export default function MeetingDetailView() {
  const { id } = useParams<{ id: string }>();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [meeting, setMeeting] = useState<MeetingDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/meetings/${id}`, { cache: "no-store" })
      .then((res) => readJson<MeetingDetailResponse>(res))
      .then((data) => {
        if (cancelled) return;
        if (!data.ok) throw new Error(data.error);
        setMeeting(data.meeting);
      })
      .catch((err) => !cancelled && setError(err instanceof Error ? err.message : "讀取失敗"));
    return () => {
      cancelled = true;
    };
  }, [id]);

  function seek(sec: number) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = sec;
    void audio.play();
  }

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/app"
        className="inline-flex w-fit items-center gap-1.5 rounded-full py-1 text-sm text-muted transition hover:text-ink"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        回到工作台
      </Link>

      {error && (
        <div className="flex flex-col items-center rounded-3xl border border-line bg-surface px-6 py-16 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent-soft text-accent">
            <AlertIcon className="h-6 w-6" />
          </span>
          <p className="mt-4 font-semibold">{error}</p>
          <Link href="/app" className="mt-4 text-sm font-medium text-accent hover:underline">
            回到工作台
          </Link>
        </div>
      )}

      {!meeting && !error && <DetailSkeleton />}

      {meeting && (
        <>
          {/* 標題 */}
          <header className="animate-fade-up">
            <p className="mb-2 text-xs font-semibold tracking-[0.25em] text-accent">MEETING NOTES</p>
            <h1 className="font-serif text-3xl leading-tight font-black tracking-tight break-words sm:text-4xl">
              {meeting.title}
            </h1>
            <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5">
                <CalendarIcon className="h-3.5 w-3.5" />
                {formatDateTime(meeting.createdAt)}
              </span>
              {meeting.durationSec != null && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5">
                  <ClockIcon className="h-3.5 w-3.5" />
                  {formatTime(meeting.durationSec)}
                </span>
              )}
              {meeting.audio?.fileName && (
                <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5">
                  <FileAudioIcon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{meeting.audio.fileName}</span>
                  {meeting.audio.sizeBytes != null && (
                    <span className="shrink-0 text-faint">・{formatSize(meeting.audio.sizeBytes)}</span>
                  )}
                </span>
              )}
            </div>
          </header>

          {/* 錄音播放器：捲動時固定在上方，點逐字稿時間可以直接聽 */}
          {meeting.audio ? (
            <div className="sticky top-[4.5rem] z-20 flex items-center gap-2 rounded-full border border-line bg-surface/95 p-1.5 pr-2 shadow-card backdrop-blur sm:gap-3">
              <audio
                ref={audioRef}
                controls
                preload="metadata"
                src={meeting.audio.url}
                className="h-10 min-w-0 flex-1"
              />
              <a
                href={`${meeting.audio.url}?download=1`}
                title="下載錄音檔"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ink px-3 py-2 text-xs font-medium text-paper transition hover:bg-accent sm:px-4"
              >
                <DownloadIcon className="h-4 w-4" />
                <span className="hidden sm:inline">下載</span>
              </a>
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-line px-4 py-3 text-sm text-faint">
              這筆紀錄沒有錄音檔。
            </p>
          )}

          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
            <NotesView notes={meeting.notes} notesError={meeting.errorMessage} />
            <TranscriptView
              segments={meeting.transcript.segments}
              durationSec={meeting.durationSec}
              onSeek={meeting.audio ? seek : undefined}
            />
          </div>
        </>
      )}
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <div className="flex flex-col gap-3">
        <span className="h-3 w-28 animate-pulse rounded bg-sand" />
        <span className="h-9 w-2/3 animate-pulse rounded-lg bg-sand" />
        <span className="h-6 w-1/2 animate-pulse rounded-full bg-sand" />
      </div>
      <span className="h-14 animate-pulse rounded-full bg-sand" />
      <div className="grid gap-5 lg:grid-cols-2">
        <span className="h-64 animate-pulse rounded-3xl bg-sand" />
        <span className="h-64 animate-pulse rounded-3xl bg-sand" />
      </div>
    </div>
  );
}
