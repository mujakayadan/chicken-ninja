import { BlobPreconditionFailedError, get, put } from "@vercel/blob";
import { parseEntry, rank, readEntries } from "../../../lib/ranks";

const path = "dojo/top-ten.json";
const unavailable = () => Response.json({ error: "Leaderboard unavailable" }, { status: 503 });
async function snapshot() {
  const result = await get(path, { access: "private", useCache: false });
  if (!result) return { entries: [], etag: undefined };
  if (result.statusCode !== 200) throw Error("Leaderboard read failed");
  const raw: unknown = await new Response(result.stream).json();
  const entries = readEntries(raw);
  if (!Array.isArray(raw) || entries.length !== raw.length) throw Error("Invalid standings");
  return { entries, etag: result.blob.etag };
}
export async function GET() {
  if (!process.env.BLOB_STORE_ID) return unavailable();
  try {
    return Response.json((await snapshot()).entries, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return unavailable();
  }
}
export async function POST(request: Request) {
  if (!process.env.BLOB_STORE_ID) return unavailable();
  if (
    request.headers.get("origin") !== new URL(request.url).origin ||
    !request.headers.get("content-type")?.startsWith("application/json")
  )
    return new Response(null, { status: 403 });
  const length = Number(request.headers.get("content-length"));
  if (!length || length > 256) return new Response(null, { status: 413 });
  const entry = parseEntry(await request.json().catch(() => null));
  if (!entry) return new Response(null, { status: 400 });
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const { entries, etag } = await snapshot();
      if (
        entries.some(
          (row) =>
            row.name === entry.name &&
            row.score === entry.score &&
            row.birds === entry.birds &&
            row.combo === entry.combo,
        )
      )
        return Response.json({ entries, placed: true });
      const updated = rank([...entries, entry]);
      if (!updated.includes(entry)) return Response.json({ entries, placed: false });
      await put(path, JSON.stringify(updated), {
        access: "private",
        addRandomSuffix: false,
        contentType: "application/json",
        ...(etag ? { allowOverwrite: true, ifMatch: etag } : { allowOverwrite: false }),
      });
      return Response.json({ entries: updated, placed: true });
    } catch (error) {
      if (
        !(error instanceof BlobPreconditionFailedError) &&
        !(error instanceof Error && error.message.includes("already exists"))
      )
        return unavailable();
    }
  }
  return unavailable();
}
