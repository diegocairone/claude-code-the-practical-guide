# CLAUDE.md

We're building the app described in @SPEC.MD. Read that file for general architectural task or to double-check the exact database structure, tech stack or application architecture.

Keep your replies extremelly concise and focus on conveying the information. No unnecesary fluff, no long code snippets.

Whenever working with any third-party library or something similar, you MUST look up the official documentation to ensure that you are working with up-to-date information.
Use DocsExplorer subagent for efficient documention lookup.

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A full-stack note-taking web app with rich text editing and public note sharing. Built with Next.js App Router, Bun runtime, SQLite, better-auth, and TipTap editor.

## Commands

```bash
bun run dev      # Start dev server (http://localhost:3000)
bun run build    # Production build
bun run start    # Start production server
bun run lint     # Run ESLint
```

> Use `bun` (not `npm`) as the package manager and runtime.

## Architecture

### Stack

- **Runtime:** Bun (native SQLite client, package manager)
- **Framework:** Next.js App Router — server components for data fetching, client components for TipTap + interactive UI
- **Database:** SQLite at `data/app.db` via Bun's native SQLite client — raw SQL, no ORM
- **Auth:** better-auth (session middleware + server helpers)
- **Editor:** TipTap (content stored as JSON in `content_json` column)
- **Styling:** TailwindCSS v4

### Key Files (planned/in progress)

- `lib/db.ts` — singleton DB connection; `query<T>`, `get<T>`, `run` helpers
- `lib/notes.ts` — note repository functions (all enforce `user_id` scoping)
- `app/api/notes/` — CRUD route handlers (require auth, return 401 otherwise)
- `app/api/notes/[id]/share/` — toggle public sharing, generate nanoid slug
- `app/api/public-notes/[slug]/` — unauthenticated read-only access
- `components/NoteEditor.tsx` — TipTap client component with toolbar
- `components/PublicNoteViewer.tsx` — read-only TipTap render (`editable: false`)

### Routes

- `/` — landing page
- `/dashboard` — authenticated notes list
- `/notes/[id]` — note editor
- `/p/[slug]` — public read-only note view
- `/auth/login`, `/auth/register` — auth pages

### Database Schema

better-auth manages `user`, `session`, `account`, `verification` tables. Custom table:

```sql
CREATE TABLE notes (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  content_json TEXT NOT NULL,     -- JSON.stringify(tiptap doc)
  is_public INTEGER NOT NULL DEFAULT 0,
  public_slug TEXT UNIQUE,        -- nanoid, 16+ chars
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES user(id)
);
```

## Key Conventions

- **Auth enforcement:** every `/dashboard`, `/notes/[id]` route and `/api/notes` handler must verify session server-side; all note SQL queries filter by `user_id`
- **TipTap content:** always stored as `JSON.stringify(editor.getJSON())`; loaded via `JSON.parse`. Never use `dangerouslySetInnerHTML` with unsanitized data
- **Public slugs:** generated with `nanoid()` at 16+ chars; set to NULL when sharing is disabled
- **TypeScript:** strict mode enabled; use the `Note` type from `lib/notes.ts` across the app
- **DB initialization:** schema setup lives in `scripts/init-db.ts` or a `.sql` file (not auto-migrated)
