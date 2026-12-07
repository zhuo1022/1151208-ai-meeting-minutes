import type { Metadata } from "next";
import HomeDashboard from "@/components/HomeDashboard";

export const metadata: Metadata = { title: "工作台｜AI會議紀錄小幫手" };

export default function AppHome() {
  return <HomeDashboard />;
}
