// @vitest-environment node

import { get, put } from "@vercel/blob";
import { GET, POST } from "./route";

vi.mock("@vercel/blob", () => ({
  get: vi.fn(),
  put: vi.fn(),
  BlobPreconditionFailedError: class extends Error {},
}));
const score = { name: "EGG", birds: 4, combo: 3, score: 80 };
function post(data: unknown, origin = "https://example.com") {
  const body = JSON.stringify(data);
  return POST(
    new Request("https://example.com/api/leaderboard", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "content-length": String(body.length),
        origin,
      },
      body,
    }),
  );
}
beforeEach(() => {
  vi.stubEnv("BLOB_STORE_ID", "mock");
  vi.resetAllMocks();
});
afterEach(() => {
  vi.unstubAllEnvs();
});
it("serves an empty board before the first entry", async () => {
  vi.mocked(get).mockResolvedValue(null);
  expect(await (await GET()).json()).toEqual([]);
  expect(await (await post(score)).json()).toEqual({ entries: [score], placed: true });
  expect(JSON.parse(String(vi.mocked(put).mock.calls[0]?.[1]))).toEqual([score]);
  expect(put).toHaveBeenCalledWith(
    "dojo/top-ten.json",
    expect.any(String),
    expect.objectContaining({ access: "private", allowOverwrite: false }),
  );
});
it("rejects invalid submissions before storage", async () => {
  expect((await post(score, "https://other.example")).status).toBe(403);
  expect((await post({ ...score, score: 99999 })).status).toBe(400);
  expect(get).not.toHaveBeenCalled();
});
it("re-reads the board after simultaneous first writes", async () => {
  const first = { ...score, name: "FLY", score: 95 };
  vi.mocked(get)
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce({
      statusCode: 200,
      stream: new Response(JSON.stringify([first])).body,
      blob: { etag: "version" },
    } as Awaited<ReturnType<typeof get>>);
  vi.mocked(put).mockRejectedValueOnce(Error("already exists"));
  expect(await (await post(score)).json()).toEqual({ entries: [first, score], placed: true });
  expect(put).toHaveBeenLastCalledWith(
    "dojo/top-ten.json",
    expect.any(String),
    expect.objectContaining({ ifMatch: "version" }),
  );
});
it("allows the game to run without remote storage", async () => {
  vi.stubEnv("BLOB_STORE_ID", undefined);
  expect((await GET()).status).toBe(503);
  expect((await post(score)).status).toBe(503);
});
