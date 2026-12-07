import { put } from "@vercel/blob";

/**
 * 把錄音檔存到 Vercel Blob（private：沒有公開網址，只能用 token 從伺服器讀取）。
 * token 讀 .env.local 的 BLOB_READ_WRITE_TOKEN（@vercel/blob 會自動讀）。
 * 路徑：recordings/<userId>/<時間>-<隨機字串>.<副檔名>，不放原始檔名以免中文或特殊字元出問題。
 */
export async function saveRecording(userId: string, file: File) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error("缺少環境變數 BLOB_READ_WRITE_TOKEN，錄音檔沒有存檔。");
  }
  const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
  const blob = await put(`recordings/${userId}/${Date.now()}.${ext}`, file, {
    access: "private",
    addRandomSuffix: true,
    contentType: file.type || undefined,
  });
  return { url: blob.url, pathname: blob.pathname };
}
