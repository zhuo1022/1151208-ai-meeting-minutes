"use client";

import Link from "next/link";
import { useState } from "react";
import { Logo, Waveform } from "@/components/Brand";
import { AlertIcon, CheckIcon } from "@/components/icons";

type Mode = "login" | "register";

/** 只接受站內路徑，避免 ?next=https://壞網站 被拿來轉址 */
function safeNext(): string {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/app";
}

export default function AuthForm({ mode }: { mode: Mode }) {
  const isLogin = mode === "login";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isLogin ? { email, password } : { email, password, name }),
      });
      const data = (await res.json().catch(() => null)) as { ok: boolean; error?: string } | null;
      if (!data?.ok) throw new Error(data?.error ?? `發生錯誤（HTTP ${res.status}）`);
      // 整頁跳轉，讓 proxy 和 header 都拿到新的登入 cookie
      window.location.href = safeNext();
    } catch (err) {
      setError(err instanceof Error ? err.message : "發生錯誤");
      setLoading(false);
    }
  }


  const input =
    "w-full rounded-xl border border-line bg-surface px-4 py-3 text-[15px] outline-none transition placeholder:text-faint focus:border-ink focus:ring-4 focus:ring-ink/5";

  return (
    <main className="grid flex-1 lg:grid-cols-[1fr_1.1fr]">
      {/* 左側品牌區（桌機才顯示） */}
      <aside className="relative hidden overflow-hidden bg-ink p-12 text-paper lg:flex lg:flex-col">
        <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-accent/30 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="relative">
          <Logo tone="light" />
        </div>
        <div className="relative mt-auto">
          <Waveform bars={34} className="mb-10 h-14" />
          <p className="font-serif text-4xl leading-snug font-bold">
            開完會，
            <br />
            紀錄就好了。
          </p>
          <ul className="mt-8 flex flex-col gap-3 text-sm text-paper/70">
            {["分好講者的逐字稿", "AI 摘要、重點與待辦", "錄音私密保存，隨時回放"].map((t) => (
              <li key={t} className="flex items-center gap-2.5">
                <CheckIcon className="h-4 w-4 text-accent" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* 表單 */}
      <div className="relative flex flex-col px-5 py-8 sm:px-10">
        <div className="paper-grain pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
        <div className="relative flex items-center justify-between">
          <span className="lg:invisible">
            <Logo />
          </span>
          <Link href="/" className="text-sm text-muted transition hover:text-ink">
            ← 回首頁
          </Link>
        </div>

        <div className="relative mx-auto my-auto w-full max-w-sm py-12">
          <h1 className="font-serif text-3xl font-bold tracking-tight">{isLogin ? "歡迎回來" : "建立你的帳號"}</h1>
          <p className="mt-2 text-muted">
            {isLogin ? "登入後繼續整理你的會議紀錄。" : "免費註冊，上傳第一段會議錄音試試看。"}
          </p>

          <form onSubmit={submit} className="mt-8 flex flex-col gap-4">
            {!isLogin && (
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium">名稱</span>
                <input
                  className={input}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  maxLength={50}
                  autoComplete="name"
                  placeholder="大家怎麼稱呼你"
                />
              </label>
            )}
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium">Email</span>
              <input
                className={input}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="you@example.com"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium">密碼</span>
              <input
                className={input}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={isLogin ? undefined : 8}
                autoComplete={isLogin ? "current-password" : "new-password"}
                placeholder={isLogin ? "輸入密碼" : "至少 8 個字元"}
              />
            </label>

            {error && (
              <p className="flex items-start gap-2 rounded-xl bg-accent-soft px-4 py-3 text-sm text-accent-deep">
                <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-ink py-3.5 text-[15px] font-semibold text-paper transition hover:bg-accent disabled:opacity-60"
            >
              {loading && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              )}
              {loading ? "處理中…" : isLogin ? "登入" : "免費註冊"}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-muted">
            {isLogin ? "還沒有帳號？" : "已經有帳號了？"}
            <Link
              href={isLogin ? "/register" : "/login"}
              className="ml-1 font-semibold text-accent underline-offset-4 hover:underline"
            >
              {isLogin ? "免費註冊" : "登入"}
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
