import { afterEach, describe, expect, it, vi } from "vitest";
import { isSessionGone } from "./isSessionGone";

const answer = (response) => vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response));

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("isSessionGone", () => {
  it("is true when the server answers without a user", async () => {
    answer(Response.json({}));
    expect(await isSessionGone()).toBe(true);

    answer(Response.json(null));
    expect(await isSessionGone()).toBe(true);
  });

  it("is false when the server still knows the user", async () => {
    answer(Response.json({ user: { name: "Jane" } }));
    expect(await isSessionGone()).toBe(false);
  });

  it("is false when the server does not give a usable answer", async () => {
    answer(new Response("", { status: 500 }));
    expect(await isSessionGone()).toBe(false);

    answer(new Response("not JSON"));
    expect(await isSessionGone()).toBe(false);
  });

  it("is false when the request fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    expect(await isSessionGone()).toBe(false);
  });
});
