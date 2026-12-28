# Architecture.md

## 1. Overview

The app is local-first. The device database is what the app reads and writes. The cloud copies it.

```
 Pen / finger / keyboard
          |
          v
   Canvas + React UI
          |
          v
   IndexedDB (Dexie)  <---- source of truth on each device
          |
          +----> Sync engine <----> Supabase (login, Postgres, Realtime) <----> other devices
          |
          +----> Backup engine ---> TeraBox (JSON backup + PDF), Drive as fallback
```

## 2. Parts

| Part | Job |
| --- | --- |
| Canvas | Captures pen input and draws pages |
| Local database | Stores all notes and the list of unsent changes |
| Sync engine | Sends local changes, receives remote changes, merges |
| Backup engine | Copies notebooks to TeraBox (or Drive) and restores them |
| PDF exporter | Turns pages into a downloadable file |
| Service worker | Lets the app open without internet |

## 3. Data model

```
folders 1--* notebooks 1--* pages 1--* items
```

An item is a pen stroke or a text box.

```ts
type Base = {
  id: string;
  changedAt: number;   // ms, set by the device making the change
  deleted: boolean;
};

type Folder   = Base & { name: string; parentId: string | null };
type Notebook = Base & { title: string; folderId: string | null };
type Page     = Base & { notebookId: string; position: number;
                         paper: 'plain' | 'ruled' | 'grid' };

type Item = Base & { pageId: string } & (
  | { kind: 'stroke'; tool: 'fountain' | 'ball' | 'fineliner' | 'pencil' | 'highlighter';
      color: string; size: number; settings: PenSettings;
      points: [x: number, y: number, pressure: number][] }
  | { kind: 'text'; x: number; y: number; width: number; text: string; size: number; color: string }
);
```

`PenSettings` is `{ stability: number; tip: number; sensitivity: number; concentration: number }`, all 0 to 100. Thickness is `size`. Concentration means ink opacity. Stability means line smoothing. Each pen remembers its own settings on the device.

Each local table also has a `dirty` flag (1 = not yet sent).

## 4. Server tables (Supabase)

```sql
create table folders (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users,
  name text not null,
  parent_id uuid references folders,
  changed_at bigint not null,
  deleted boolean not null default false,
  server_at timestamptz not null default now()
);

create table notebooks (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users,
  folder_id uuid references folders,
  title text not null,
  changed_at bigint not null,
  deleted boolean not null default false,
  server_at timestamptz not null default now()
);

create table pages (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users,
  notebook_id uuid not null references notebooks,
  position double precision not null,
  paper text not null default 'ruled',
  changed_at bigint not null,
  deleted boolean not null default false,
  server_at timestamptz not null default now()
);

create table items (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users,
  page_id uuid not null references pages,
  kind text not null check (kind in ('stroke','text')),
  data jsonb not null,
  changed_at bigint not null,
  deleted boolean not null default false,
  server_at timestamptz not null default now()
);

-- Keep the newer change and stamp the server time
create function keep_newest() returns trigger language plpgsql as $$
begin
  if tg_op = 'UPDATE' and new.changed_at < old.changed_at then
    return null;  -- ignore the older change
  end if;
  new.server_at = now();
  return new;
end $$;

-- Security, triggers, indexes and live updates for every table
do $$
declare t text;
begin
  foreach t in array array['folders','notebooks','pages','items'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy own_rows on %I for all
      using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
    execute format('create trigger newest before insert or update on %I
      for each row execute function keep_newest()', t);
    execute format('create index on %I (user_id, server_at)', t);
    execute format('alter publication supabase_realtime add table %I', t);
  end loop;
end $$;
```

## 5. Sync

**Push**
1. Take rows where `dirty = 1`, in this order: folders, notebooks, pages, items. Parent folders go before child folders.
2. Upsert them in batches of 200.
3. Clear `dirty` only if the row did not change again while sending.

**Pull**
1. On app start, reconnect and return to the screen, fetch rows with `server_at` later than the saved cursor, minus 1 minute of overlap.
2. Read in pages of 500, ordered by `server_at` then `id`.
3. Apply each row, then save the new cursor.

**Live**
Subscribe to Realtime changes while the app is open. Live messages can be missed, so pull again after every reconnect.

**Merge rules**
- The larger `changedAt` wins, for every row.
- Two people drawing on one page do not clash, because each stroke is its own row.
- Erase sets `deleted = true`. Undo sets it back with a new `changedAt`.
- Limit: a device with a wrong clock can win unfairly. This is acceptable for one user.

## 6. Drawing

- Two canvas layers: finished strokes below, the stroke in progress above.
- `pen` draws. `mouse` draws. `touch` scrolls and zooms, unless "Draw with finger" is on.
- The canvas uses `touch-action: none`, so the app handles finger scrolling and zooming itself.
- Use `getCoalescedEvents()` where available for smoother lines.
- Scale the canvas by `devicePixelRatio` for sharp lines.
- Draw only the visible pages.

## 7. Backup

One interface, two providers, so the rest of the app does not care which is used:

```ts
interface BackupProvider {
  connect(): Promise<void>;
  upload(path: string, file: Blob): Promise<void>;
  list(): Promise<{ path: string; changedAt: number }[]>;
  download(path: string): Promise<Blob>;
}
```

- Folder `NotesApp Backup/` holds one `<notebook-id>.json` and one PDF per notebook.
- Back up changed notebooks after 2 minutes without edits, while the app is open.
- Restore reads the JSON files and merges them with the normal rules. The PDF is only for reading.

### TeraBox (main)

- Needs `client_id`, `client_secret` and `private_secret` from TeraBox in advance. Official docs: https://www.terabox.com/integrations/docs
- Login uses OAuth. A Supabase Edge Function holds the secrets, exchanges the code and renews tokens.
- Access token: 2 days. Refresh token: 30 days (as reported in August 2026). After that, show "Reconnect TeraBox".
- Store refresh tokens in a server table that the app cannot read.
- Take the API and upload domains from the token information response.
- Upload is pre-create, then chunk upload, then finish. With several chunks, each must be larger than 4 MB. Check the exact rules in the official docs.
- Not yet verified: whether the browser can upload to TeraBox directly. Test this first. If it cannot, files go through the Edge Function and count against Supabase limits.

### Google Drive (fallback)

- Used until TeraBox access is approved. Scope: `drive.file`.
- Browser access lasts about an hour. When it ends, show "Reconnect Drive".

## 8. Security and privacy

- Row Level Security on all tables.
- Only the public (anon or publishable) Supabase key is in the app.
- Notes are not end-to-end encrypted. Do not describe the app as if they are.

## 9. Limits to watch

| Limit | What to do |
| --- | --- |
| Free Supabase database: 500 MB | Simplify stroke points and round coordinates |
| Free Supabase project pauses after 1 week unused | Resume it from the dashboard; local notes stay |
| Browsers can clear site storage | Install the app, call `navigator.storage.persist()`, keep backup on |

## 10. Automatic upload

- Each change is saved on the device first and added to an upload queue.
- Upload a notebook 2 minutes after its last edit, and also try when the app is hidden.
- If offline or signed out, keep it in the queue and retry on reconnect or next launch.
- A closed web app cannot be relied on to upload. Never promise background upload.
- Show the state: Saved on device / Uploading / Uploaded / Reconnect needed.
- Settings has an "Auto upload" switch, on by default once TeraBox is connected.

## 11. Theme

Follow the "Notes app theme" design.

- **Front page:** notebook covers in a grid, with an "Add new page" card first.
- **Writing page:** notebook tabs, an icon toolbar, pale yellow ruled paper (#FFFBE3, lines #C9D8EC) and a white floating pen tray.
- **Tools** are drawn pen icons, never word buttons. Each icon still has an accessible label.
- **Pen settings panel:** stroke preview, stability, tip, sensitivity, thickness, concentration, colours, reset and remove.
- **Pens:** fountain, ball, fineliner, highlighter, eraser, pencil. Shapes, text and image buttons sit beside them.
- Toolbar accent #B23A48, selected colour ring #2F6FE4. Fonts: Plus Jakarta Sans, and Caveat for sample handwriting.
- Touch targets at least 44 px.
