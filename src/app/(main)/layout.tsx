import AppHeader from "@/components/AppHeader";

/** 需要登入的頁面（登入檢查在 src/proxy.ts） */
export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <AppHeader />
      <div className="paper-grain pointer-events-none fixed inset-x-0 top-0 -z-10 h-96 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-8 pb-16 sm:px-8 sm:pt-12">{children}</main>
    </>
  );
}
