"use client";

import { useMemo } from "react";
import ReactCodeMirror, { EditorView } from "@uiw/react-codemirror";
import { json as jsonLang } from "@codemirror/lang-json";
import { search } from "@codemirror/search";
import { githubDark, githubLight } from "@uiw/codemirror-theme-github";
import { useTheme } from "next-themes";

interface JsonEditorProps {
  value: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  placeholder?: string;
  /** Editor font size in pixels. */
  fontSize?: number;
  /** 1-based line to highlight (e.g. a parse error). */
  errorLine?: number | null;
}

export function JsonEditor({
  value,
  onChange,
  readOnly = false,
  placeholder,
  fontSize = 16,
  errorLine,
}: JsonEditorProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const extensions = useMemo(
    () => [
      jsonLang(),
      EditorView.lineWrapping,
      search({ top: true }),
      EditorView.theme({ ".cm-scroller": { fontSize: `${fontSize}px` } }),
    ],
    [fontSize],
  );

  return (
    <ReactCodeMirror
      value={value}
      onChange={onChange}
      readOnly={readOnly}
      placeholder={placeholder}
      theme={isDark ? githubDark : githubLight}
      extensions={extensions}
      height="100%"
      style={{ height: "100%" }}
      basicSetup={{
        lineNumbers: true,
        foldGutter: true,
        highlightActiveLine: !readOnly,
        highlightActiveLineGutter: !readOnly,
      }}
      // errorLine is reserved for future scroll-to-error support.
      data-error-line={errorLine ?? undefined}
    />
  );
}
