"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Brand";
import { LogoutIcon } from "@/components/icons";

type Me = { id: string; email: string; name: string };

export default function AppHeader() {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.ok) setMe(d.user);
        else router.replace("/login");
      })
      .catch(() => {});
  }, [router]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh(); // 清掉 router 快取的已登入畫面
  }

  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-4 sm:px-8">
        <Logo href="/app" />
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          {me && (
            <div className="flex items-center gap-2.5 rounded-full border border-line bg-surface py-1 pr-1 pl-1 sm:pr-3.5">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-ink font-serif text-sm font-bold text-paper">
                {me.name.slice(0, 1) || "?"}
              </span>
              <span className="hidden max-w-[10rem] truncate text-sm font-medium sm:inline" title={me.email}>
                {me.name}
              </span>
            </div>
          )}
          <button
            onClick={logout}
            title="登出"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-muted transition hover:bg-surface hover:text-ink"
          >
            <LogoutIcon className="h-4 w-4" />
            <span className="hidden sm:inline">登出</span>
          </button>
        </div>
      </div>
    </header>
  );
}
