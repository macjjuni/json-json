import { describe, expect, it } from "vitest";
import { beautifyJson, minifyJson, sortJson, validateJson } from "./format";

describe("validateJson", () => {
  it("accepts valid JSON", () => {
    expect(validateJson('{"a":1}').ok).toBe(true);
  });

  it("rejects empty input", () => {
    const result = validateJson("   ");
    expect(result.ok).toBe(false);
  });

  it("reports error position on the correct line", () => {
    const text = '{\n  "a": 1,\n  "b": ,\n}';
    const result = validateJson(text);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.line).toBe(3);
    }
  });
});

describe("beautifyJson", () => {
  it("pretty-prints with 2 spaces by default", () => {
    const result = beautifyJson('{"a":1}');
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.output).toBe('{\n  "a": 1\n}');
  });

  it("supports 4-space indentation", () => {
    const result = beautifyJson('{"a":1}', "4");
    if (result.ok) expect(result.output).toBe('{\n    "a": 1\n}');
  });

  it("supports tab indentation", () => {
    const result = beautifyJson('{"a":1}', "tab");
    if (result.ok) expect(result.output).toBe('{\n\t"a": 1\n}');
  });

  it("returns an error for invalid JSON", () => {
    expect(beautifyJson("{bad}").ok).toBe(false);
  });
});

describe("minifyJson", () => {
  it("removes whitespace", () => {
    const result = minifyJson('{\n  "a": 1\n}');
    if (result.ok) expect(result.output).toBe('{"a":1}');
  });
});

describe("sortJson", () => {
  it("sorts object keys alphabetically and recursively", () => {
    const result = sortJson('{"b":1,"a":{"d":2,"c":3}}');
    if (result.ok) expect(result.output).toBe('{\n  "a": {\n    "c": 3,\n    "d": 2\n  },\n  "b": 1\n}');
  });

  it("preserves array order", () => {
    const result = sortJson("[3,1,2]");
    if (result.ok) expect(result.output).toBe("[\n  3,\n  1,\n  2\n]");
  });
});
