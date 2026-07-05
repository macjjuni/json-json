import { Formatter } from "@/components/editor/Formatter";

export default function Home() {
  return (
    <main className="flex h-screen flex-col">
      <div className="min-h-0 flex-1">
        <Formatter />
      </div>

      {/* SEO / help content, scrollable below the fold. */}
      <section className="border-t border-slate-200 px-6 py-10 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-400">
        <div className="mx-auto max-w-3xl space-y-4">
          <h2 className="text-base font-semibold text-slate-800 dark:text-slate-200">
            Free online JSON formatter, validator &amp; minifier
          </h2>
          <p>
            <strong>json-json</strong> pretty-prints, validates, and minifies JSON entirely in your
            browser. Nothing is uploaded to a server — your data never leaves your device, which
            makes it safe to use with sensitive payloads and API responses.
          </p>
          <p>
            Paste JSON into the left panel and it is formatted instantly. Choose 2-space, 4-space, or
            tab indentation, minify to a single line, or sort object keys alphabetically. Invalid
            JSON is reported with the exact line and column of the first error.
          </p>
          <p className="text-xs text-slate-400">
            Shortcuts: <kbd>⌘/Ctrl + Enter</kbd> to format · <kbd>⌘/Ctrl + Shift + M</kbd> to minify.
          </p>
        </div>
      </section>
    </main>
  );
}
