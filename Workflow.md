# Workflow.md

How the app behaves for the user, and how the project is built.

## A. User workflows

### First use
1. Open the website on the tablet.
2. Add it to the home screen.
3. Start writing. No login is needed yet.
4. Sign in with Google to sync.
5. Turn on TeraBox backup in Settings (or Drive until TeraBox is approved).

### Daily writing
1. On the front page, pick a notebook or tap "Add new page".
2. Write, draw or type.
3. Each stroke saves on the device at once.
4. When online, it syncs.
5. 2 minutes after the last edit, the notebook uploads to TeraBox. If offline or closed, it uploads next time.

### Another device
1. Install the app and sign in with the same Google account.
2. Wait for "Synced".
3. Open and edit.

### Download or view
- In the app: open the notebook, tap "Download PDF".
- Without the app: open `NotesApp Backup` in TeraBox and open the PDF.

### Recover
- Deleted by mistake: Trash, then Restore.
- New or cleared device: sign in, then use "Restore from backup" if sync did not bring the notes back.

## B. Development workflow

### Run on your laptop

```bash
npm install
npm run dev -- --host
```

Open the "Network" address on your tablet, on the same Wi-Fi. This is good for testing the pen. Offline install and Google sign-in need the hosted HTTPS link.

### Environment file (`.env.local`)

```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_GOOGLE_CLIENT_ID=
```

The TeraBox secrets do not go in this file. Set them as Supabase function secrets (`supabase secrets set`).

Add `.env.local` to `.gitignore`. Set the same three values in Cloudflare Pages.

### For each task

1. Take the next unticked task in `Implementation-Plan.md`.
2. Make a branch: `git checkout -b feature/eraser`
3. Ask the agent to do that one task, following `Agent.md`.
4. Run `npm run lint && npm run typecheck && npm test`.
5. Test on the tablet.
6. Commit, merge into `main`, push. Cloudflare publishes it.
7. Tick the task.

### Prompt to start the agent

> Read Agent.md, Architecture.md, Implementation-Plan.md and Workflow.md, and use the files in `design/` as the visual reference. Start Phase 0. Do one task at a time, tell me how to test it, and wait for me before the next one.

## C. Test checklist before each release

- [ ] Pen writes and palm leaves no marks
- [ ] Undo and redo work
- [ ] Notes survive closing the app
- [ ] App opens offline
- [ ] Two devices sync
- [ ] PDF opens and looks correct

## D. When something breaks

| Problem | Check |
| --- | --- |
| Not syncing | Internet, signed in, Supabase project not paused |
| Login fails | Redirect addresses in Google Cloud and Supabase |
| Backup stopped | Tap "Reconnect TeraBox" (or "Reconnect Drive") |
| Old version showing | Tap "New version available", or close and reopen |
| A release broke something | Roll back to the earlier deployment in Cloudflare Pages |
