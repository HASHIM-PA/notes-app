# Implementation-Plan.md

Do the phases in order. Finish the "Done when" test before starting the next phase.

## Phase 0: Setup

- [ ] Apply for TeraBox Open Platform credentials (approval may take time, so do it first)
- [x] Install Node.js (current LTS), Git and a code editor
- [x] `npm create vite@latest notes-app -- --template react-ts`
- [x] Add ESLint, Vitest and the scripts `dev`, `build`, `lint`, `typecheck`, `test`
- [ ] Create a GitHub repository and push
- [ ] Connect it to Cloudflare Pages (build command `npm run build`, output `dist`)

**Done when:** the starter page opens on the tablet from the hosted link.

## Phase 1: Pen

- [ ] One full-screen page with two canvas layers
- [ ] Pointer input with pressure
- [ ] Smooth strokes with perfect-freehand
- [ ] Fountain, ball, fineliner, pencil, highlighter, eraser (removes whole strokes)
- [ ] Pen settings panel: preview, stability, tip, sensitivity, thickness, concentration
- [ ] Colours, custom colour, reset, remove pen
- [ ] Undo and redo
- [ ] Palm handling: pen draws, finger scrolls, "Draw with finger" switch
- [ ] Zoom and scroll
- [ ] Apply the theme (`Architecture.md` section 11)

**Done when:** you write a full page on your tablet and it feels smooth, with no palm marks.

## Phase 2: Notebooks and offline saving

- [ ] Dexie tables as in `Architecture.md`
- [ ] Save each stroke at pen-up
- [ ] Front page: notebook covers with an "Add new page" card first (adds a page in a new or chosen notebook)
- [ ] Notebook list, create, rename, move to trash, restore
- [ ] Notebook tabs on the writing page
- [ ] Folders
- [ ] Add, reorder and delete pages
- [ ] Paper styles: plain, ruled, grid
- [ ] Text boxes
- [ ] Search by notebook title
- [ ] Tablet, phone and laptop layouts

**Done when:** you close the app, reopen it, and everything is still there.

## Phase 3: Install and offline

- [ ] App name and icons
- [ ] vite-plugin-pwa with offline caching
- [ ] Ask for persistent storage
- [ ] "New version available" button
- [ ] Install on tablet, phone and laptop

**Done when:** the app opens from the home screen in aeroplane mode.

## Phase 4: Login and sync

- [ ] Create the Supabase project
- [ ] Run the SQL from `Architecture.md` as `supabase/migrations/001_init.sql`
- [ ] Set up Google sign-in in Google Cloud and Supabase
- [ ] Push, pull and live updates
- [ ] Merge tests in Vitest
- [ ] Status label: Saved on device / Syncing / Synced / Offline
- [ ] Upload notes made before the first login

**Done when:**
- A line drawn on the tablet appears on the phone.
- Both devices edit offline, reconnect, and both changes remain.
- A second test account cannot see your notes.

## Phase 5: Backup and download

- [ ] PDF export with pdf-lib, including typed text in the languages you use
- [ ] "Download PDF" for one page or a whole notebook
- [ ] Backup provider interface
- [ ] Edge Function for TeraBox login and token renewal
- [ ] Test upload and download with TeraBox
- [ ] If TeraBox is not approved yet, use Google Drive
- [ ] Automatic upload queue (`Architecture.md` section 10) and "Upload now"
- [ ] "Restore from backup"
- [ ] "Export all" as one file

**Done when:** you clear a test device and get every test note back.

Note: pdf-lib's built-in fonts do not cover Hindi or Gujarati. Typing in those needs an embedded font and a check that the letters join correctly. Drawing the text to an image is the fallback.

## Phase 6: Extras (after a few weeks of daily use)

- [ ] Photos in pages
- [ ] Writing on imported PDFs
- [ ] Favourites
- [ ] Shape straightening
- [ ] Handwriting search
- [ ] Sharing with other people

## Open decisions

- [ ] Which tablet and pen?
- [ ] Only for you, or for other users too?
- [ ] App name?
