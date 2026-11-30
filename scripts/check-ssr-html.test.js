import { describe, expect, it } from "vitest";

import { findMissingContent } from "./check-ssr-html.mjs";

describe("findMissingContent", () => {
  it("accepts a body with a heading and navigation", () => {
    const html = '<html><body><nav class="x"><a>Home</a></nav><h1>Title</h1></body></html>';
    expect(findMissingContent(html)).toEqual([]);
  });

  it("accepts h2 and h3 as headings", () => {
    expect(findMissingContent("<body><nav></nav><h2>A</h2></body>")).toEqual([]);
    expect(findMissingContent("<body><nav></nav><h3 id='a'>A</h3></body>")).toEqual([]);
  });

  it("reports an empty body (content only inside scripts)", () => {
    const html =
      '<html><body><script>self.__next_f.push("<nav><h1>Title</h1></nav>")</script></body></html>';
    expect(findMissingContent(html)).toEqual(["heading (h1-h3)", "navigation (<nav>)"]);
  });

  it("reports a missing heading or a missing navigation", () => {
    expect(findMissingContent("<body><nav></nav><h4>A</h4></body>")).toEqual(["heading (h1-h3)"]);
    expect(findMissingContent("<body><h1>A</h1><navbar></navbar></body>")).toEqual([
      "navigation (<nav>)",
    ]);
  });

  it("reports a document without a body", () => {
    expect(findMissingContent("<html><head></head></html>")).toEqual(["<body>"]);
  });
});
