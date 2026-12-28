# Agent.md

Instructions for any AI coding agent working on this project. Read this first, then `Architecture.md`, `Implementation-Plan.md` and `Workflow.md`.

## Project

A handwriting, sketching and typed-notes web app (PWA) for tablet, phone and laptop. It works offline, syncs between devices and backs up to the user's TeraBox (Google Drive until TeraBox access is approved). Working name: `notes-app`.

Current assumptions (ask before changing):
- One person uses it, on their own devices.
- The tablet is the main writing device and may be iPad or Android.
- Running cost must stay at zero.

## The user

Has basic coding comfort and can follow tutorials. Therefore:
- Explain each step in simple English.
- Give exact commands and say where to run them.
- Say what the user should see when a step works.
- Explain how to get any key or account needed.

## Tech stack

| Job | Tool |
| --- | --- |
| UI | React + TypeScript (strict mode) |
| Build | Vite |
| PWA | vite-plugin-pwa |
| Drawing | HTML Canvas, Pointer Events, perfect-freehand |
| Local database | IndexedDB with Dexie |
| Login and sync | Supabase (Google sign-in, Postgres, Realtime) |
| Backup | TeraBox Open Platform API, through a Supabase Edge Function |
| Backup fallback | Google Drive API, `drive.file` scope only |
| PDF | pdf-lib |
| Tests | Vitest (logic), Playwright (screens) |
| Hosting | Cloudflare Pages |

Do not add another framework or paid service without asking.

## Folder structure

```
src/
  app/          routes, layout, app start
  canvas/       drawing, input handling, rendering
  db/           Dexie tables and queries
  sync/         push, pull, live updates, merge rules
  backup/       storage providers (TeraBox, Drive), export, restore
  pdf/          PDF creation
  ui/           shared buttons, dialogs, toolbar
  types.ts      shared data types
supabase/
  migrations/   SQL files, numbered
  functions/    server functions (TeraBox login and tokens)
tests/
```

## Theme

Follow the theme in `Architecture.md` section 11 and the screen files in `design/`. They are look-only mockups: copy the layout and colours, but build real components.

## Rules that must never be broken

1. **Save locally first.** Every change goes to IndexedDB before any network call. The app must work fully offline.
2. **Never lose a note.** No hard delete of user content. Set `deleted = true`.
3. **Stroke points never change after pen-up.** Editing means a new item.
4. **Only `sync/` talks to Supabase data tables.** UI and canvas read and write through `db/`.
5. **Row Level Security on every table.** A user reads and writes only their own rows.
6. **No secrets in the code or in Git.** Use `.env.local`. Never put the Supabase `service_role` or secret key, or the TeraBox `client_secret` or `private_secret`, in the app.
   Never use unofficial TeraBox cookie (`ndus`) methods.
7. **Do not re-render React on every pen movement.** Draw straight to the canvas.
8. **Database changes go in a new migration file.** Do not edit an applied one.

## Code style

- Small files, one job each. Split a file that passes about 300 lines.
- Named exports. No `any`.
- Page coordinates are stored in a fixed page space of 1240 x 1754, never in screen pixels.
- IDs are `crypto.randomUUID()`, created on the device.
- Comments explain why, not what.

## How to work

1. Work on one task from `Implementation-Plan.md` at a time, in order.
2. Say what you will change before changing it.
3. Run `npm run lint`, `npm run typecheck` and `npm test` before saying a task is done.
4. Say plainly what you could not test. Pen feel must be checked by the user on a real tablet.
5. Tick the task in `Implementation-Plan.md` only after its test passes.

## Ask the user before

- Changing the database structure after real notes exist
- Deleting data or files
- Adding a dependency that is large or paid
- Changing the sync or merge rules
