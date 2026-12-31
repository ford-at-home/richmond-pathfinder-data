import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

describe("data explorer server function", () => {
  it("parses without csvParse, which the published server refuses inside a request", () => {
    const source = readFileSync(
      join(__dirname, "..", "src", "lib", "explorer.functions.ts"),
      "utf8",
    );
    const code = source.replace(/\/\/.*$/gm, "");
    expect(code).toContain("csvParseRows");
    expect(code).not.toMatch(/\bcsvParse\b(?!Rows)/);
  });
});
