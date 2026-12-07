// Windows Smart App Control 會擋下 Next.js 原生 SWC binary（.node），
// 這裡把 @next/swc-wasm-nodejs 複製到 Next 的 WASM fallback 目錄，讓 Next 改用 WASM 版編譯器。
import { cpSync, existsSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
try {
  const src = dirname(require.resolve("@next/swc-wasm-nodejs/package.json"));
  const nextDir = dirname(require.resolve("next/package.json"));
  const dest = join(nextDir, "wasm", "@next", "swc-wasm-nodejs");
  if (existsSync(dest)) rmSync(dest, { recursive: true, force: true });
  cpSync(src, dest, { recursive: true });
  console.log("[setup-swc-wasm] copied to", dest);
} catch (e) {
  console.warn("[setup-swc-wasm] skipped:", e.message);
}
