import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchOwnPosts } from "./fetchOwnPosts";
import { MESSAGES } from "./messages";

const answer = (response) => vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response));

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchOwnPosts", () => {
  it("returns the posts and asks the given address", async () => {
    answer(Response.json([{ slug: "my-post" }]));

    expect(await fetchOwnPosts("/api/posts?mine=1")).toEqual([{ slug: "my-post" }]);
    expect(fetch).toHaveBeenCalledWith("/api/posts?mine=1");
  });

  it("throws an error with the status, never the text of the server", async () => {
    answer(Response.json({ error: "Database Error" }, { status: 500 }));

    await expect(fetchOwnPosts("/api/posts?mine=1")).rejects.toMatchObject({
      message: MESSAGES.OWN_POSTS_NOT_LOADED,
      status: 500,
    });
  });

  it("gives the status 401 when the login has expired", async () => {
    answer(Response.json({ error: MESSAGES.SESSION_EXPIRED }, { status: 401 }));

    await expect(fetchOwnPosts("/api/posts?mine=1")).rejects.toMatchObject({ status: 401 });
  });

  it("throws when the request fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));

    await expect(fetchOwnPosts("/api/posts?mine=1")).rejects.toThrow("Failed to fetch");
  });
});
