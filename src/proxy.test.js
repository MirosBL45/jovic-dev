import { beforeEach, describe, expect, it, vi } from "vitest";

const { getToken } = vi.hoisted(() => ({ getToken: vi.fn() }));

vi.mock("next-auth/jwt", () => ({ getToken }));

import { config, proxy } from "./proxy";

const request = { url: "https://example.com/dashboard" };

describe("proxy", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("sends a visitor without a login to the login page with 307", async () => {
    getToken.mockResolvedValue(null);

    const response = await proxy(request);

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("https://example.com/dashboard/login");
  });

  it("lets a logged in user through", async () => {
    getToken.mockResolvedValue({ ownerId: "credentials:1" });

    const response = await proxy(request);

    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
  });

  it("runs only on the dashboard, so the login page cannot redirect to itself", () => {
    expect(config.matcher).toBe("/dashboard");
  });
});
