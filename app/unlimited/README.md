# /unlimited — Me, Unlimited

A private life planner at `mkparrish.com/unlimited`. It covers a daily check-in, a vision board, a season-by-season plan, a letting-go ritual, a journal, style and date-night guides, and an AI learning path. People open it from a link; it is not in the nav, the sitemap or search results (`robots: noindex`). They can install it on a phone's home screen as an app.

**Privacy model:** there is no backend. Everything a person types is stored in their own browser's `localStorage` and never leaves the device. This repository is public, so seed content stays general. Nothing personal belongs in code.

## Layout

```
page.tsx              Server entry: metadata, robots, manifest, theme colour
UnlimitedApp.tsx      Client shell: header, section nav, focus management, error boundary, toasts
unlimited.css         MK brand theme, all scoped under .unl (tokens and gradients documented at the top)
lib/
  schema.ts           Types, seed, sanitizer, schema versioning and migrations, backup format
  store.ts            In-memory state with debounced persistence, save status, undo, cross-tab sync
  actions.ts          Every state change as a pure function
  finance.ts          Car affordability maths
  dates.ts            Local-date keys and habit streaks
  content.ts          Static copy (affirmations, looks, stores, dates, weeks, apps)
  backup.ts           Backup file download and read
  image.ts            Photo resize to a small JPEG data URL
  hooks.ts            useIsClient, useHash, usePrefersReducedMotion
  icon-art.tsx        App icon artwork (rendered by icon.tsx, apple-icon.tsx and app-icon/[size])
components/           UI building blocks, tiles, dialog, backup panel, status
views/                One file per section
app.webmanifest/      Install manifest scoped to /unlimited
assets/               Bebas Neue (SIL OFL), used only to render icons at build time
lib/__tests__/        Vitest unit tests
../../e2e/            Playwright end-to-end and axe accessibility tests
```

## Data and operations

- **Storage keys:** `meUnlimited` holds a versioned envelope, `{ app, v, savedAt, data }`. Drafts are kept under `meUnlimited.draft.*`. `meUnlimited.v1` is the first release's format; it is migrated on load and removed once the new write succeeds.
- **Writes** are debounced by 400 ms and flushed when the tab is hidden or closed. A failed write, such as a full or blocked storage, shows a persistent notice with a Download backup action. The app keeps working in memory.
- **Unreadable data** is copied to `meUnlimited.corrupt-<timestamp>` before the app falls back to the seed. It is never silently dropped.
- **Rollback safety:** if a page loads data written by a newer schema (a deploy was rolled back), the store goes read-only and never overwrites that data.
- **Backups** are the same envelope as JSON. Restore accepts both the envelope and the bare v1 object, which is also what the standalone artifact version exports. Every restore can be undone.
- **Photos** are resized to at most 900 px as JPEG (about 60–150 KB each), to stay well inside the roughly 5 MB `localStorage` quota.

### Changing the data shape

1. Bump `SCHEMA_VERSION` in `lib/schema.ts`.
2. Add `MIGRATIONS[newVersion]`, which turns the previous version's data into the new shape.
3. Update `sanitizeState` for the new fields.
4. Add a fixture of the old shape to `lib/__tests__/schema.test.ts` and check it migrates.
5. Note in the PR that a rollback past this release puts returning visitors in read-only mode until it is redeployed. That is intended.

### Helping someone recover data

- **They have a backup file:** open Journal, then Keep my data safe, then Restore from file.
- **A section crashed:** the error screen's Download my data button saves the raw stored JSON. It can be restored the same way.
- **Storage was corrupted:** the original text is under a `meUnlimited.corrupt-*` key. They can find it in the browser devtools under Application, then Local Storage.

## Checks

```bash
npm run lint && npm run typecheck && npm run format:check
npm test              # unit tests (Vitest)
npm run build
npm run test:e2e      # Playwright, desktop + mobile, including axe on every section
```

CI (`.github/workflows/ci.yml`) runs all of these on every pull request.

In sandboxes without Playwright's bundled browser, point the tests at a local Chromium with `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/path/to/chrome`.
