import { parse as parseJsonc, type ParseError, printParseErrorCode } from "jsonc-parser";

export type IndentStyle = "2" | "4" | "tab";

export interface JsonError {
  message: string;
  /** 1-based line number */
  line: number;
  /** 1-based column number */
  column: number;
  /** 0-based character offset into the source */
  offset: number;
}

export type FormatResult =
  | { ok: true; output: string }
  | { ok: false; error: JsonError };

export type ValidateResult =
  | { ok: true }
  | { ok: false; error: JsonError };

function indentToWhitespace(indent: IndentStyle): string | number {
  if (indent === "tab") return "\t";
  return indent === "4" ? 4 : 2;
}

/**
 * Convert a 0-based character offset into 1-based line/column coordinates.
 */
function offsetToPosition(text: string, offset: number): { line: number; column: number } {
  let line = 1;
  let column = 1;
  const bound = Math.min(offset, text.length);
  for (let i = 0; i < bound; i++) {
    if (text[i] === "\n") {
      line++;
      column = 1;
    } else {
      column++;
    }
  }
  return { line, column };
}

/**
 * Validate JSON and, on failure, report the location of the first error.
 * Uses jsonc-parser to collect a precise offset, then maps it to line/column.
 */
export function validateJson(text: string): ValidateResult {
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    return { ok: false, error: { message: "Empty input", line: 1, column: 1, offset: 0 } };
  }

  const errors: ParseError[] = [];
  parseJsonc(text, errors, { allowTrailingComma: false, disallowComments: true });

  if (errors.length === 0) {
    return { ok: true };
  }

  const first = errors[0];
  const { line, column } = offsetToPosition(text, first.offset);
  return {
    ok: false,
    error: {
      message: printParseErrorCode(first.error),
      line,
      column,
      offset: first.offset,
    },
  };
}

/**
 * Beautify (pretty-print) JSON with the given indentation.
 */
export function beautifyJson(text: string, indent: IndentStyle = "2"): FormatResult {
  const validation = validateJson(text);
  if (!validation.ok) return validation;

  try {
    const value = JSON.parse(text);
    return { ok: true, output: JSON.stringify(value, null, indentToWhitespace(indent)) };
  } catch (err) {
    return {
      ok: false,
      error: { message: (err as Error).message, line: 1, column: 1, offset: 0 },
    };
  }
}

/**
 * Minify (compact) JSON, stripping all insignificant whitespace.
 */
export function minifyJson(text: string): FormatResult {
  const validation = validateJson(text);
  if (!validation.ok) return validation;

  try {
    const value = JSON.parse(text);
    return { ok: true, output: JSON.stringify(value) };
  } catch (err) {
    return {
      ok: false,
      error: { message: (err as Error).message, line: 1, column: 1, offset: 0 },
    };
  }
}

/**
 * Recursively sort object keys alphabetically. Arrays keep their order.
 */
function sortValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortValue);
  }
  if (value !== null && typeof value === "object") {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      sorted[key] = sortValue((value as Record<string, unknown>)[key]);
    }
    return sorted;
  }
  return value;
}

/**
 * Sort all object keys alphabetically and pretty-print the result.
 */
export function sortJson(text: string, indent: IndentStyle = "2"): FormatResult {
  const validation = validateJson(text);
  if (!validation.ok) return validation;

  try {
    const value = JSON.parse(text);
    return {
      ok: true,
      output: JSON.stringify(sortValue(value), null, indentToWhitespace(indent)),
    };
  } catch (err) {
    return {
      ok: false,
      error: { message: (err as Error).message, line: 1, column: 1, offset: 0 },
    };
  }
}
