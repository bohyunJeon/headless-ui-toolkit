// @vitest-environment node
// http 패키지는 DOM을 쓰지 않는다. jsdom 환경에서는 jsdom의 AbortController와 Node(undici)의 Request가
// 서로 다른 AbortSignal 구현이라 `new Request(..., { signal })`이 TypeError를 던지므로 node 환경에서 실행한다.
import { describe, expect, it, vi } from "vitest";
import { createHttpClient, HttpError, parseJson } from "./client.js";

describe("createHttpClient", () => {
  it("joins baseUrl with relative path", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    const client = createHttpClient({ baseUrl: "https://api.example.com", fetchImpl: fetchMock });
    await client.get("/users");
    const req = fetchMock.mock.calls[0]![0] as Request;
    expect(req.url).toBe("https://api.example.com/users");
  });

  it("merges timeout AbortSignal into Request when timeoutMs is set", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    const client = createHttpClient({
      baseUrl: "https://example.com",
      fetchImpl: fetchMock,
      timeoutMs: 60_000,
    });
    await client.get("/ok");
    const req = fetchMock.mock.calls[0]![0] as Request;
    expect(req.signal).toBeDefined();
    expect(req.signal.aborted).toBe(false);
  });
});

describe("parseJson", () => {
  it("returns parsed body when ok", async () => {
    const res = new Response(JSON.stringify({ a: 1 }), { status: 200 });
    await expect(parseJson<{ a: number }>(res)).resolves.toEqual({ a: 1 });
  });

  it("throws HttpError with status when not ok", async () => {
    const res = new Response(JSON.stringify({ err: "bad" }), { status: 400 });
    try {
      await parseJson(res);
      expect.fail("expected throw");
    } catch (e) {
      expect(e).toBeInstanceOf(HttpError);
      expect((e as HttpError).status).toBe(400);
    }
  });
});
