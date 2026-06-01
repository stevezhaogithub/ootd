# Copilot instructions for `ootd`

Interactive ML/DL learning system for beginners: **read the principle, write the
code**. Python runs in-browser; lessons are MDX.

## Architecture (the big picture)

Two deployables plus a shared content tree:

- `web/` — Next.js 16 (App Router) + React 19 + TS + Tailwind 4. Renders lessons
  and runs Python in the browser.
- `api/` — FastAPI + SQLAlchemy. Serves course metadata and (server-side) user
  progress. SQLite in dev, PostgreSQL in prod.
- `content/` — course material as `content/<path>/<course>/<lesson>.mdx`, with
  `path.json` / `course.json` for metadata. **Both** `web/src/lib/content.ts`
  (Node `fs`) and `api/app/content_loader.py` read this same tree independently;
  changes to the layout must be mirrored in both.

Lesson rendering flow: `content.ts#getLesson` reads raw MDX → the
`learn/[path]/[course]/[lesson]` page passes the string to the `Lesson` **server
component**, which compiles it with `@mdx-js/mdx` and injects interactive client
components (`CodeRunner`, `GradientDescentViz`, `Quiz`).

Code execution flow: `CodeRunner` → `usePyodide` hook → `pyodide.worker.ts` (a
Web Worker) loads Pyodide from CDN, runs user code, and returns stdout plus
matplotlib figures as base64 PNGs. The heavy interpreter stays off the UI thread.

## Conventions specific to this repo

- **Do NOT use `next-mdx-remote`.** It is unstable on Next 16 + React 19 and
  previously caused prerender failures and OOM. MDX is compiled with
  `@mdx-js/mdx` (`outputFormat: "function-body"` + `run`) inside the `Lesson`
  server component. Add new lesson-embeddable components to the `components` map
  there.
- **Pyodide only runs in the Worker.** Anything Python-related goes through
  `pyodide.worker.ts`; the message protocol lives in `web/src/types/pyodide.ts`.
  Extra packages are auto-loaded via `loadPackagesFromImports`.
- **Lesson content keys** are `"<path>/<course>/<lesson>"` (slash-joined slugs).
  This key is used by both `CompleteButton` (localStorage) and the backend
  `progress` table.
- MVP progress is client-side (localStorage via `useProgress`); the FastAPI
  `progress` endpoints + `Progress` model exist for future account-based sync.
  `user_id` defaults to `"anon"`.
- MDX frontmatter fields read by the loaders: `title`, `order`, `summary`
  (lessons); `course.json`/`path.json` add `level` (`beginner|intermediate|
  advanced`). Ordering is by `order` then slug.
- UI copy is in Chinese.

## Commands

```bash
# Frontend
cd web && npm install
npm run dev                                   # localhost:3000
NODE_OPTIONS=--max-old-space-size=2048 npm run build
npm run lint                                  # eslint (flat config)

# Backend
cd api && python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000     # /docs for OpenAPI

# End-to-end smoke (single server only — see memory note)
cd web && npx next start -p 3100              # in one shell
node scripts/smoke-lesson.cjs                 # in another: runs a lesson, asserts a figure renders
node scripts/smoke-pyodide.cjs                # /playground variant
```

## Memory / process hygiene (important)

The dev/build toolchain is memory-hungry. **Run only one server at a time**, stop
it when done, and never run multiple Next servers + Playwright Chromium + repeated
`npm run build` concurrently — that exhausted system memory before. Cap the build
heap with `NODE_OPTIONS=--max-old-space-size=2048`.

## Gotchas

- `web/next.config.ts` pins `turbopack.root` to silence multi-lockfile warnings;
  use `import.meta.dirname` (Node 22), not CJS `__dirname`.
- In the Pyodide worker, reference the worker global as `ctx`
  (`self as unknown as DedicatedWorkerGlobalScope`) — redeclaring `self` breaks
  the TS build.
