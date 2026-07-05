# json-json

Beautiful, fast, privacy-first JSON formatter. Format, validate, and minify JSON
entirely in your browser — nothing is uploaded to a server.

Built with Next.js 15 (App Router), TypeScript, Tailwind CSS v4, and CodeMirror 6.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm test` | Run unit tests (Vitest) |
| `npm run test:watch` | Watch-mode tests |

## Features (Phase 1 — MVP)

- Split editor: paste on the left, formatted output on the right
- Beautify with 2-space / 4-space / tab indentation
- Minify to a single line
- Sort object keys alphabetically
- Live validation with the line/column of the first error
- Copy, download `.json`, upload (incl. drag & drop)
- Auto-format toggle (300 ms debounce)
- Dark / light theme
- Input persisted to `localStorage`
- Keyboard shortcuts: `⌘/Ctrl + Enter` format · `⌘/Ctrl + Shift + M` minify

## Architecture

Formatting/validation logic lives in `src/lib/json/` as pure, framework-free
functions covered by unit tests. The React layer only calls into them.

```
src/
├── app/                     # App Router pages, layout, global styles
├── components/
│   ├── editor/              # Formatter orchestrator + CodeMirror wrapper
│   ├── providers/          # Theme provider
│   └── ui/                 # Shared UI (theme toggle)
├── lib/json/               # Pure format/validate/sort/download helpers (+ tests)
└── stores/                 # Zustand store (persisted)
```

See [PLAN.md](PLAN.md) for the full roadmap (Phase 2 viewer/converters, Phase 3
diff/search/share).
