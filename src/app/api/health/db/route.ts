import { connectDB } from "@/lib/mongodb";
import { Meeting } from "@/models/Meeting";

/** GET /api/health/db：確認資料庫連得上，順便回傳會議筆數 */
export async function GET() {
  try {
    const conn = await connectDB();
    const meetings = await Meeting.estimatedDocumentCount();
    return Response.json({
      ok: true,
      db: conn.connection.name,
      meetings,
    });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    );
  }
}
