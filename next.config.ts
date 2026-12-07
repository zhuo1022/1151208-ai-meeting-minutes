import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // webpack 打包 @vercel/oidc（@vercel/blob 的依賴）會失敗：
  // "ES Modules may not assign module.exports"，所以讓 Node 直接 require，不打包
  serverExternalPackages: ["@vercel/blob", "@vercel/oidc"],
};

export default nextConfig;
