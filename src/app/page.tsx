import Link from "next/link";
import type { ReactNode } from "react";
import { Logo, Waveform } from "@/components/Brand";
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  ListCheckIcon,
  LockIcon,
  MicIcon,
  PlayIcon,
  SparkIcon,
  TranscriptIcon,
  UploadIcon,
  UserIcon,
  UsersIcon,
} from "@/components/icons";

/** 首頁：服務介紹（未登入可看；已登入會被 proxy 導到 /app） */
export default function LandingPage() {
  return (
    <div className="relative flex flex-1 flex-col">
      <SiteNav />
      <main className="flex-1">
        <Hero />
        <FeatureStrip />
        <Features />
        <Audience />
        <Steps />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </div>
  );
}

/* ───────────────────────── 導覽列 ───────────────────────── */

function SiteNav() {
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:gap-6 sm:px-8">
        <Logo />
        <nav className="hidden items-center gap-7 text-sm text-muted md:flex">
          <a href="#features" className="transition hover:text-ink">功能</a>
          <a href="#audience" className="transition hover:text-ink">適合誰</a>
          <a href="#steps" className="transition hover:text-ink">怎麼開始</a>
          <a href="#faq" className="transition hover:text-ink">常見問題</a>
        </nav>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <Link
            href="/login"
            className="rounded-full px-3 py-2 text-sm font-medium text-muted transition hover:text-ink max-[400px]:hidden"
          >
            登入
          </Link>
          <Link
            href="/register"
            className="shrink-0 rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper transition hover:bg-accent"
          >
            免費註冊
          </Link>
        </div>
      </div>
    </header>
  );
}

/* ───────────────────────── Hero ───────────────────────── */

function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* 背景：紙張顆粒＋朱紅光暈 */}
      <div className="paper-grain pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      <div className="pointer-events-none absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full bg-accent/15 blur-3xl" />
      <div className="pointer-events-none absolute top-60 left-[-15%] h-[420px] w-[420px] rounded-full bg-marker/40 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pt-14 pb-20 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pt-24 lg:pb-28">
        <div className="animate-fade-up">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3 py-1.5 text-xs font-medium text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            上傳錄音，AI 幫你寫會議紀錄
          </p>
          <h1 className="font-serif text-[2.6rem] leading-[1.15] font-black tracking-tight sm:text-6xl lg:text-[4.2rem]">
            開完會，
            <br />
            <span className="marker">紀錄就好了</span>。
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            把會議錄音丟進來，幾分鐘後拿到分好講者的<strong className="font-semibold text-ink">逐字稿</strong>、
            一段<strong className="font-semibold text-ink">摘要</strong>、條列的<strong className="font-semibold text-ink">重點</strong>，
            還有誰該在什麼時候做什麼的<strong className="font-semibold text-ink">待辦清單</strong>。
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/register"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-accent px-7 py-3.5 text-base font-semibold text-white shadow-[0_10px_30px_-10px_var(--color-accent)] transition hover:bg-accent-deep"
            >
              免費開始使用
              <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-full border border-line bg-surface px-7 py-3.5 text-base font-medium transition hover:border-ink"
            >
              我已經有帳號
            </Link>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
            {["自動分辨講者", "繁體中文輸出", "錄音私密保存"].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <CheckIcon className="h-4 w-4 text-accent" />
                {t}
              </li>
            ))}
          </ul>
        </div>

        <HeroMockup />
      </div>
    </section>
  );
}

/** Hero 右側的產品示意圖（純 HTML/CSS） */
function HeroMockup() {
  return (
    <div className="relative mx-auto w-full max-w-md animate-fade-up [animation-delay:150ms] lg:max-w-none">
      {/* 後方疊一張卡，做出紙張堆疊感 */}
      <div className="absolute inset-x-6 -bottom-4 top-6 rotate-2 rounded-3xl border border-line bg-sand" />

      <div className="relative rounded-3xl border border-line bg-surface p-5 shadow-lift sm:p-6">
        {/* 錄音檔 */}
        <div className="flex items-center gap-3 rounded-2xl bg-paper p-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink text-paper">
            <MicIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">產品週會・第 12 次</p>
            <p className="text-xs text-faint">18:42 ・ 3 位講者</p>
          </div>
          <Waveform bars={18} className="h-7 w-24 shrink-0" />
        </div>

        {/* 摘要 */}
        <div className="mt-5">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-accent">
            <SparkIcon className="h-3.5 w-3.5" />
            摘要
          </p>
          <p className="text-sm leading-relaxed text-ink/85">
            確認新版官網於下月中上線，首頁設計需在週五前定稿；客戶回饋將整理後於下次週會討論。
          </p>
        </div>

        {/* 待辦 */}
        <div className="mt-5">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-accent">
            <ListCheckIcon className="h-3.5 w-3.5" />
            待辦事項
          </p>
          <ul className="flex flex-col gap-2">
            {[
              { task: "完成首頁設計定稿", who: "阿明", due: "週五前", done: true },
              { task: "整理客戶回饋清單", who: "小美", due: "下次週會", done: false },
            ].map((a) => (
              <li key={a.task} className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5">
                <span
                  className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 ${
                    a.done ? "border-accent bg-accent text-white" : "border-line"
                  }`}
                >
                  {a.done && <CheckIcon className="h-3 w-3" strokeWidth={3} />}
                </span>
                <span className={`min-w-0 flex-1 truncate text-sm ${a.done ? "text-faint line-through" : ""}`}>
                  {a.task}
                </span>
                <span className="hidden shrink-0 rounded-full bg-paper px-2 py-0.5 text-[11px] text-muted sm:inline">
                  {a.who}・{a.due}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* 逐字稿片段 */}
        <div className="mt-5 border-t border-dashed border-line pt-4">
          <div className="flex gap-2.5 text-sm">
            <span className="shrink-0 font-mono text-xs text-faint">03:12</span>
            <span className="shrink-0 rounded-md bg-accent-soft px-1.5 text-xs font-semibold text-accent-deep">A</span>
            <span className="truncate text-muted">那我們就訂下個月十五號上線…</span>
          </div>
        </div>
      </div>

      {/* 浮動標籤 */}
      <div className="absolute -top-4 -left-3 hidden animate-float items-center gap-2 rounded-full border border-line bg-surface px-3 py-2 text-xs font-medium shadow-card sm:flex">
        <UsersIcon className="h-4 w-4 text-accent" />
        已分辨 3 位講者
      </div>
      <div className="absolute -right-3 -bottom-6 hidden animate-float items-center gap-2 rounded-full bg-ink px-3 py-2 text-xs font-medium text-paper shadow-card [animation-delay:1.5s] sm:flex">
        <ClockIcon className="h-4 w-4" />
        點時間，直接回放那一句
      </div>
    </div>
  );
}

/* ───────────────────────── 特色帶 ───────────────────────── */

function FeatureStrip() {
  const items = ["mp3", "m4a", "wav", "webm", "ogg", "flac", "mp4", "中文", "English", "日本語"];
  return (
    <section className="border-y border-line bg-surface/60">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-5 py-6 sm:flex-row sm:px-8">
        <p className="shrink-0 text-xs font-semibold tracking-[0.2em] text-faint">支援常見格式與語言</p>
        <ul className="flex flex-wrap justify-center gap-2 sm:justify-start">
          {items.map((t) => (
            <li key={t} className="rounded-full border border-line bg-paper px-3 py-1 font-mono text-xs text-muted">
              {t}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────────────────────── 功能 ───────────────────────── */

function SectionHeading({ eyebrow, title, desc }: { eyebrow: string; title: ReactNode; desc?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-accent">{eyebrow}</p>
      <h2 className="font-serif text-3xl leading-tight font-bold tracking-tight sm:text-[2.6rem]">{title}</h2>
      {desc && <p className="mt-4 text-base leading-relaxed text-muted">{desc}</p>}
    </div>
  );
}

function Features() {
  const features = [
    {
      icon: TranscriptIcon,
      title: "分好講者的逐字稿",
      desc: "每一句都標上是誰說的、在第幾分第幾秒，簡體字也會自動轉成台灣繁體。",
    },
    {
      icon: SparkIcon,
      title: "一眼看懂的摘要與重點",
      desc: "AI 讀完整場會議，寫出三到六句的摘要，再把重點依重要性條列出來。",
    },
    {
      icon: ListCheckIcon,
      title: "自動抓出待辦事項",
      desc: "「誰」要在「什麼時候」做「什麼事」，會議裡講過的都幫你整理成清單。",
    },
    {
      icon: PlayIcon,
      title: "點一下就回放原音",
      desc: "對逐字稿有疑問？點旁邊的時間，錄音就從那一句開始播放。",
    },
    {
      icon: CalendarIcon,
      title: "所有會議都在一個地方",
      desc: "每次上傳都會存進你的歷史紀錄，隨時回來查上次到底決定了什麼。",
    },
    {
      icon: LockIcon,
      title: "錄音只有你看得到",
      desc: "錄音檔存在私有雲端空間，沒有公開網址；每個帳號只看得到自己的會議。",
    },
  ];

  return (
    <section id="features" className="scroll-mt-20 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="FEATURES"
          title={
            <>
              不用再邊開會<span className="marker">邊打字</span>
            </>
          }
          desc="專心討論就好。會議紀錄這種事，交給 AI 處理。"
        />
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, desc }, i) => (
            <div
              key={title}
              className="group relative overflow-hidden rounded-3xl border border-line bg-surface p-7 transition hover:-translate-y-1 hover:shadow-lift"
            >
              <span className="absolute top-6 right-7 font-serif text-5xl font-black text-sand transition group-hover:text-accent-soft">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="relative grid h-11 w-11 place-items-center rounded-2xl bg-accent-soft text-accent">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="relative mt-5 text-lg font-bold">{title}</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-muted">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 適合誰 ───────────────────────── */

function Audience() {
  const people = [
    { role: "專案經理・PM", scene: "每週例會、跨部門協調", gain: "會後馬上發出待辦，追進度不再靠記憶。" },
    { role: "業務・顧問", scene: "客戶訪談、需求確認", gain: "客戶說過的每個要求都有原話可查。" },
    { role: "研究者・學生", scene: "訪談、小組討論、課堂", gain: "逐字稿直接拿來分析，省下聽打的時間。" },
    { role: "新創・小團隊", scene: "站會、腦力激盪", gain: "沒有專職秘書，也能留下完整的決策紀錄。" },
  ];

  return (
    <section id="audience" className="scroll-mt-20 bg-ink py-20 text-paper sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <div>
            <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-accent">FOR WHOM</p>
            <h2 className="font-serif text-3xl leading-tight font-bold sm:text-[2.6rem]">
              給所有
              <br />
              「開完會還要寫紀錄」的人
            </h2>
            <p className="mt-5 max-w-md leading-relaxed text-paper/60">
              只要你的工作需要開會、需要記住會議裡講了什麼，就用得上。
            </p>
          </div>
          <ul className="grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 sm:grid-cols-2">
            {people.map((p) => (
              <li key={p.role} className="bg-ink p-7 transition hover:bg-white/[0.03]">
                <span className="mb-4 grid h-9 w-9 place-items-center rounded-full border border-white/15 text-accent">
                  <UserIcon className="h-4 w-4" />
                </span>
                <p className="text-lg font-bold">{p.role}</p>
                <p className="mt-1 text-xs tracking-wide text-paper/45">{p.scene}</p>
                <p className="mt-4 text-sm leading-relaxed text-paper/75">{p.gain}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 怎麼開始 ───────────────────────── */

function Steps() {
  const steps = [
    { icon: UserIcon, title: "免費註冊", desc: "用 Email 建立帳號，不到一分鐘。" },
    { icon: UploadIcon, title: "上傳會議錄音", desc: "拖曳或選擇音檔，手機錄的也可以。" },
    { icon: SparkIcon, title: "拿到會議紀錄", desc: "逐字稿、摘要、重點、待辦一次到齊，並自動存檔。" },
  ];

  return (
    <section id="steps" className="scroll-mt-20 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading eyebrow="HOW IT WORKS" title="三個步驟，就這樣" />
        <ol className="relative mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
          {/* 桌機版的連接虛線 */}
          <div className="absolute top-7 right-[16%] left-[16%] hidden border-t-2 border-dashed border-line md:block" />
          {steps.map(({ icon: Icon, title, desc }, i) => (
            <li key={title} className="relative flex flex-col items-center text-center">
              <span className="relative grid h-14 w-14 place-items-center rounded-2xl border border-line bg-surface shadow-card">
                <Icon className="h-6 w-6" />
                <span className="absolute -top-2 -right-2 grid h-6 w-6 place-items-center rounded-full bg-accent text-xs font-bold text-white">
                  {i + 1}
                </span>
              </span>
              <h3 className="mt-5 text-lg font-bold">{title}</h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">{desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────────────────────── 常見問題 ───────────────────────── */

function Faq() {
  const faqs = [
    {
      q: "錄音可以多長、多大？",
      a: "單一檔案最長約 23 分鐘、最大 25 MB。支援 mp3、m4a、wav、webm、ogg、flac、mp4 等常見格式。",
    },
    {
      q: "支援哪些語言？",
      a: "可以自動偵測，也可以手動指定中文、英文或日文。中文結果一律輸出台灣繁體與慣用詞。",
    },
    {
      q: "處理一場會議要多久？",
      a: "依錄音長度而定，通常 1～3 分鐘。完成後會自動存進你的歷史紀錄。",
    },
    {
      q: "我的錄音安全嗎？",
      a: "錄音檔存在私有雲端空間，沒有公開網址，必須登入你的帳號才能播放或下載；其他使用者看不到你的任何會議。",
    },
  ];

  return (
    <section id="faq" className="scroll-mt-20 border-t border-line bg-surface/50 py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <SectionHeading eyebrow="FAQ" title="常見問題" />
        <div className="mt-12 divide-y divide-line rounded-3xl border border-line bg-surface">
          {faqs.map((f) => (
            <details key={f.q} className="group px-6 py-5 sm:px-8 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                {f.q}
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line text-muted transition group-open:rotate-45 group-open:border-accent group-open:text-accent">
                  +
                </span>
              </summary>
              <p className="mt-3 pr-8 text-sm leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 最後的 CTA ───────────────────────── */

function FinalCta() {
  return (
    <section className="px-5 pb-20 sm:px-8 sm:pb-28">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-accent px-6 py-16 text-center text-white sm:px-12 sm:py-20">
        <div className="pointer-events-none absolute inset-0 opacity-25 [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:22px_22px]" />
        <Waveform
          bars={60}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 justify-center opacity-25"
          barClassName="bg-white"
        />
        <div className="relative">
          <h2 className="font-serif text-3xl leading-tight font-black sm:text-5xl">下一場會議，讓 AI 來記。</h2>
          <p className="mx-auto mt-4 max-w-lg text-white/80">註冊免費，上傳一段錄音就能看到效果。</p>
          <Link
            href="/register"
            className="group mt-9 inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-base font-semibold text-accent-deep shadow-lift transition hover:bg-paper"
          >
            立即免費註冊
            <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-faint sm:flex-row sm:px-8">
        <Logo />
        <p>© 2026 AI會議紀錄小幫手</p>
      </div>
    </footer>
  );
}
