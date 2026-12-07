import { Suspense } from "react";
import MeetingDetailView from "@/components/MeetingDetailView";

/** 會議紀錄詳細頁；資料由 MeetingDetailView 從 /api/meetings/[id] 讀取 */
export default function MeetingPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-sand" />}>
      <MeetingDetailView />
    </Suspense>
  );
}
