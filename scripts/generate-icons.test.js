import { describe, expect, it } from "vitest";

import { buildIco } from "./generate-icons.mjs";

describe("buildIco", () => {
  const images = [
    { size: 16, png: Buffer.from([1, 2, 3]) },
    { size: 32, png: Buffer.from([4, 5, 6, 7]) },
  ];
  const ico = buildIco(images);

  it("writes the icon header with the number of images", () => {
    expect(ico.readUInt16LE(0)).toBe(0);
    expect(ico.readUInt16LE(2)).toBe(1);
    expect(ico.readUInt16LE(4)).toBe(2);
  });

  it("writes the size, length and position of every image", () => {
    const first = 6;
    const second = 6 + 16;

    expect(ico.readUInt8(first)).toBe(16);
    expect(ico.readUInt32LE(first + 8)).toBe(3);
    expect(ico.readUInt32LE(first + 12)).toBe(38);

    expect(ico.readUInt8(second)).toBe(32);
    expect(ico.readUInt32LE(second + 8)).toBe(4);
    expect(ico.readUInt32LE(second + 12)).toBe(41);
  });

  it("puts the images after the entries, in the same order", () => {
    expect([...ico.subarray(38)]).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("writes 0 for an image of 256 pixels", () => {
    const big = buildIco([{ size: 256, png: Buffer.from([0]) }]);
    expect(big.readUInt8(6)).toBe(0);
    expect(big.readUInt8(7)).toBe(0);
  });
});
