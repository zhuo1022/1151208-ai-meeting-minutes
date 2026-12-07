import { get } from "@vercel/blob";
import { logError } from "@/lib/errors";
import { findOwnMeeting } from "@/lib/meetings";
import { getCurrentUser, unauthorized } from "@/lib/session";

/**
 * GET /api/meetings/[id]/audio → 播放／下載錄音檔
 * 錄音檔在 Vercel Blob 是 private，所以由這裡確認登入與擁有者之後，從 Blob 串流回去。
 * 會轉送 Range header，讓 <audio> 可以拖曳進度條。
 * 加上 ?download=1 會以附件下載。
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const { id } = await params;

  try {
    const meeting = await findOwnMeeting(user.id, id);
    const blobUrl = meeting?.audio?.blobUrl;
    if (!blobUrl) return new Response("找不到錄音檔。", { status: 404 });

    const range = request.headers.get("range");
    const result = await get(blobUrl, {
      access: "private",
      ...(range && { headers: { range } }),
    });
    if (!result || result.statusCode !== 200) return new Response("找不到錄音檔。", { status: 404 });

    const upstream = result.headers;
    const headers = new Headers({
      "Content-Type": meeting.audio?.contentType || result.blob.contentType || "application/octet-stream",
      "Accept-Ranges": "bytes",
      "Cache-Control": "private, no-store",
    });
    for (const h of ["content-length", "content-range", "etag", "last-modified"]) {
      const v = upstream.get(h);
      if (v) headers.set(h, v);
    }
    if (new URL(request.url).searchParams.has("download")) {
      const name = meeting.audio?.fileName || "recording";
      headers.set("Content-Disposition", `attachment; filename*=UTF-8''${encodeURIComponent(name)}`);
    }

    // Blob 有回 Content-Range 代表是部分內容
    const status = upstream.get("content-range") ? 206 : 200;
    return new Response(result.stream, { status, headers });
  } catch (err) {
    logError("meetings:audio", err);
    return new Response("讀取錄音檔失敗。", { status: 500 });
  }
}
