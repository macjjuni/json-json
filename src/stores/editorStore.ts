import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { IndentStyle, JsonError } from "@/lib/json/format";

export const MIN_FONT_SIZE = 10;
export const MAX_FONT_SIZE = 24;
export const DEFAULT_FONT_SIZE = 16;

interface EditorState {
  input: string;
  output: string;
  indent: IndentStyle;
  autoFormat: boolean;
  fontSize: number;
  error: JsonError | null;
  status: string | null;
  setInput: (value: string) => void;
  setOutput: (value: string) => void;
  setIndent: (indent: IndentStyle) => void;
  setAutoFormat: (value: boolean) => void;
  setFontSize: (size: number) => void;
  setError: (error: JsonError | null) => void;
  setStatus: (status: string | null) => void;
}

export const useEditorStore = create<EditorState>()(
  persist(
    (set) => ({
      input: "",
      output: "",
      indent: "2",
      autoFormat: true,
      fontSize: DEFAULT_FONT_SIZE,
      error: null,
      status: null,
      setInput: (value) => set({ input: value }),
      setOutput: (value) => set({ output: value }),
      setIndent: (indent) => set({ indent }),
      setAutoFormat: (autoFormat) => set({ autoFormat }),
      setFontSize: (size) =>
        set({ fontSize: Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, size)) }),
      setError: (error) => set({ error }),
      setStatus: (status) => set({ status }),
    }),
    {
      name: "json-json-editor",
      // Rehydrate manually from the client after mount (see Formatter) so
      // server and first client render agree.
      skipHydration: true,
      // Only persist user content and preferences, not transient status.
      partialize: (state) => ({
        input: state.input,
        indent: state.indent,
        autoFormat: state.autoFormat,
        fontSize: state.fontSize,
      }),
    },
  ),
);
