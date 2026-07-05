"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  useEditorStore,
  MIN_FONT_SIZE,
  MAX_FONT_SIZE,
  DEFAULT_FONT_SIZE,
} from "@/stores/editorStore";
import { beautifyJson, minifyJson, sortJson, type IndentStyle } from "@/lib/json/format";
import { copyText, downloadText } from "@/lib/json/download";
import { Button } from "@/components/ui/Button";
import { SplitPane } from "@/components/ui/SplitPane";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

// CodeMirror touches `document`/`window`, so load it only on the client.
const JsonEditor = dynamic(
  () => import("@/components/editor/JsonEditor").then((m) => m.JsonEditor),
  {
    ssr: false,
    loading: () => <div className="h-full w-full animate-pulse bg-slate-50 dark:bg-slate-900" />,
  },
);

const SAMPLE = JSON.stringify(
  {
    name: "json-json",
    version: "0.1.0",
    features: ["beautify", "minify", "validate"],
    private: true,
    author: { name: "you", url: "https://example.com" },
  },
  null,
  2,
);

export function Formatter() {
  const {
    input,
    output,
    indent,
    autoFormat,
    fontSize,
    error,
    status,
    setInput,
    setOutput,
    setIndent,
    setAutoFormat,
    setFontSize,
    setError,
    setStatus,
  } = useEditorStore();

  // Avoid rendering persisted state until the store has hydrated to prevent
  // a hydration mismatch between server ("") and client (restored value).
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
    useEditorStore.persist.rehydrate();
  }, []);

  const runBeautify = useCallback(
    (source: string, indentStyle: IndentStyle) => {
      if (source.trim().length === 0) {
        setOutput("");
        setError(null);
        return;
      }
      const result = beautifyJson(source, indentStyle);
      if (result.ok) {
        setOutput(result.output);
        setError(null);
        setStatus("Formatted");
      } else {
        setError(result.error);
        setStatus(null);
      }
    },
    [setOutput, setError, setStatus],
  );

  const runMinify = useCallback(() => {
    const result = minifyJson(input);
    if (result.ok) {
      setOutput(result.output);
      setError(null);
      setStatus("Minified");
    } else {
      setError(result.error);
      setStatus(null);
    }
  }, [input, setOutput, setError, setStatus]);

  const runSort = useCallback(() => {
    const result = sortJson(input, indent);
    if (result.ok) {
      setOutput(result.output);
      setError(null);
      setStatus("Keys sorted");
    } else {
      setError(result.error);
      setStatus(null);
    }
  }, [input, indent, setOutput, setError, setStatus]);

  // Debounced auto-format on input/indent change.
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!autoFormat || !hydrated) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => runBeautify(input, indent), 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [input, indent, autoFormat, hydrated, runBeautify]);

  const handleInputChange = useCallback(
    (value: string) => {
      setInput(value);
      if (!autoFormat) setStatus(null);
    },
    [setInput, autoFormat, setStatus],
  );

  const handleCopy = useCallback(async () => {
    const ok = await copyText(output);
    setStatus(ok ? "Copied to clipboard" : "Copy failed");
  }, [output, setStatus]);

  const handleDownload = useCallback(() => {
    if (!output) return;
    downloadText(output, "formatted.json");
    setStatus("Downloaded");
  }, [output, setStatus]);

  const handleFile = useCallback(
    async (file: File) => {
      const text = await file.text();
      setInput(text);
      setStatus(`Loaded ${file.name}`);
    },
    [setInput, setStatus],
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      const file = e.dataTransfer.files?.[0];
      if (file) void handleFile(file);
    },
    [handleFile],
  );

  // Keyboard shortcuts: Cmd/Ctrl+Enter = beautify, Cmd/Ctrl+Shift+M = minify.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key === "Enter") {
        e.preventDefault();
        runBeautify(input, indent);
      } else if (mod && e.shiftKey && (e.key === "M" || e.key === "m")) {
        e.preventDefault();
        runMinify();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [input, indent, runBeautify, runMinify]);

  const clearAll = useCallback(() => {
    setInput("");
    setOutput("");
    setError(null);
    setStatus(null);
  }, [setInput, setOutput, setError, setStatus]);

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
        <div className="flex items-baseline gap-2">
          <h1 className="text-lg font-semibold tracking-tight">
            json<span className="text-blue-500">-</span>json
          </h1>
          <span className="hidden text-xs text-slate-400 sm:inline">
            Beautiful JSON formatter · runs 100% in your browser
          </span>
        </div>
        <ThemeToggle />
      </header>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-4 py-2 text-sm dark:border-slate-800">
        <Button variant="primary" onClick={() => runBeautify(input, indent)}>
          Beautify
        </Button>
        <Button onClick={runMinify}>Minify</Button>
        <Button onClick={runSort}>Sort keys</Button>

        <div className="mx-1 h-5 w-px bg-slate-200 dark:bg-slate-700" />

        <label className="flex items-center gap-1.5 text-slate-500">
          Indent
          <select
            value={indent}
            onChange={(e) => setIndent(e.target.value as IndentStyle)}
            className="rounded border border-slate-200 bg-transparent px-1.5 py-1 dark:border-slate-700"
          >
            <option value="2">2 spaces</option>
            <option value="4">4 spaces</option>
            <option value="tab">Tab</option>
          </select>
        </label>

        <label className="flex items-center gap-1.5 text-slate-500">
          <input
            type="checkbox"
            checked={autoFormat}
            onChange={(e) => setAutoFormat(e.target.checked)}
          />
          Auto
        </label>

        <div className="flex items-center gap-1 text-slate-500">
          <span className="hidden sm:inline">Font</span>
          <Button
            size="sm"
            aria-label="Decrease font size"
            onClick={() => setFontSize(fontSize - 1)}
            disabled={fontSize <= MIN_FONT_SIZE}
            className="h-7 w-7"
          >
            A−
          </Button>
          <button
            type="button"
            onClick={() => setFontSize(DEFAULT_FONT_SIZE)}
            title="Reset font size"
            className="w-9 cursor-pointer text-center tabular-nums hover:text-slate-700 dark:hover:text-slate-200"
          >
            {fontSize}
          </button>
          <Button
            size="sm"
            aria-label="Increase font size"
            onClick={() => setFontSize(fontSize + 1)}
            disabled={fontSize >= MAX_FONT_SIZE}
            className="h-7 w-7"
          >
            A+
          </Button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json,text/plain"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFile(file);
            e.target.value = "";
          }}
        />

        <div className="ml-auto flex items-center gap-2">
          <div className="min-w-0 truncate text-xs">
            {error ? (
              <span className="text-red-500">
                Error (line {error.line}:{error.column}) — {error.message}
              </span>
            ) : status ? (
              <span className="text-green-600 dark:text-green-400">{status}</span>
            ) : null}
          </div>

          <Button onClick={() => fileInputRef.current?.click()}>Upload</Button>
          <Button onClick={handleCopy} disabled={!output}>
            Copy
          </Button>
          <Button onClick={handleDownload} disabled={!output}>
            Download
          </Button>
          <Button onClick={clearAll}>Clear</Button>
        </div>
      </div>

      {/* Editors */}
      <SplitPane
        left={
          <div
            className={`absolute inset-0 ${dragActive ? "ring-2 ring-inset ring-blue-500" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
          >
            {hydrated && (
              <JsonEditor
                value={input}
                onChange={handleInputChange}
                placeholder="Paste JSON here, or drag a .json file…"
                fontSize={fontSize}
                errorLine={error?.line ?? null}
              />
            )}
            {input.length === 0 && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setInput(SAMPLE)}
                className="absolute bottom-3 right-3 bg-white/80 backdrop-blur hover:bg-white dark:bg-slate-900/80"
              >
                Load sample
              </Button>
            )}
          </div>
        }
        right={
          <div className="absolute inset-0">
            {hydrated && (
              <JsonEditor
                value={output}
                readOnly
                placeholder="Formatted output…"
                fontSize={fontSize}
              />
            )}
          </div>
        }
      />
    </div>
  );
}
