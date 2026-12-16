import { describe, expect, it } from "vitest";
import { joinClasses } from "./classNames";

describe("joinClasses", () => {
  it("joins classes with one space", () => {
    expect(joinClasses("link", "open")).toBe("link open");
  });

  it("skips undefined, null, false and empty strings", () => {
    expect(joinClasses("imageContainer", undefined)).toBe("imageContainer");
    expect(joinClasses("link", false, null, "", "open")).toBe("link open");
  });

  it("keeps a class from a condition that is true", () => {
    const isOpen = true;
    expect(joinClasses("logout", isOpen && "open")).toBe("logout open");
  });

  it("returns an empty string when there is no class", () => {
    expect(joinClasses(undefined, false)).toBe("");
  });
});
