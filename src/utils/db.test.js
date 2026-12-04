import { beforeEach, describe, expect, it, vi } from "vitest";

const connect = vi.fn();
vi.mock("mongoose", () => ({ default: { connect, set: vi.fn() } }));

async function loadConnectToDB() {
  vi.resetModules();
  const { default: connectToDB } = await import("./db");
  return connectToDB;
}

describe("connectToDB", () => {
  beforeEach(() => {
    connect.mockReset();
    delete globalThis.mongooseConnection;
  });

  it("opens one connection and reuses it on every next call", async () => {
    connect.mockResolvedValue({});
    const connectToDB = await loadConnectToDB();

    await connectToDB();
    await connectToDB();

    expect(connect).toHaveBeenCalledTimes(1);
  });

  it("reuses the connection when the module is loaded again (dev reload, serverless)", async () => {
    connect.mockResolvedValue({});

    const firstLoad = await loadConnectToDB();
    await firstLoad();
    const secondLoad = await loadConnectToDB();
    await secondLoad();

    expect(connect).toHaveBeenCalledTimes(1);
  });

  it("calls at the same time share one connection attempt", async () => {
    connect.mockResolvedValue({});
    const connectToDB = await loadConnectToDB();

    await Promise.all([connectToDB(), connectToDB(), connectToDB()]);

    expect(connect).toHaveBeenCalledTimes(1);
  });

  it("throws a short message and tries again after a failed connection", async () => {
    connect
      .mockRejectedValueOnce(new Error("querySrv ENOTFOUND secret-host"))
      .mockResolvedValue({});
    const connectToDB = await loadConnectToDB();

    await expect(connectToDB()).rejects.toThrow("Connection failed!");
    await connectToDB();

    expect(connect).toHaveBeenCalledTimes(2);
  });
});
