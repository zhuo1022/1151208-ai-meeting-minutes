"use client";

import { useState } from "react";
import AudioTranscriber from "@/components/AudioTranscriber";
import MeetingHistory from "@/components/MeetingHistory";

/** 工作台：上傳區＋歷史紀錄（上傳存檔成功後刷新列表） */
export default function HomeDashboard() {
  const [refreshKey, setRefreshKey] = useState(0);
  return (
    <div className="flex flex-col gap-8">
      <header className="animate-fade-up">
        <p className="mb-2 text-xs font-semibold tracking-[0.25em] text-accent">NEW MEETING</p>
        <h1 className="font-serif text-3xl leading-tight font-black tracking-tight sm:text-4xl">
          上傳一段會議錄音
        </h1>
        <p className="mt-2 text-muted">幾分鐘後，逐字稿、摘要、重點與待辦就會出現在這裡。</p>
      </header>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
        <AudioTranscriber onSaved={() => setRefreshKey((k) => k + 1)} />
        <aside className="lg:sticky lg:top-24">
          <MeetingHistory refreshKey={refreshKey} />
        </aside>
      </div>
    </div>
  );
}
