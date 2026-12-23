# app/_kit — MK tools kit

The foundation shared by MK Parrish's private web apps, `/unlimited` and `/workday`. The leading underscore makes this a private folder, so Next.js never turns it into a route.

Each app supplies its own data model and screens. The kit supplies everything that should behave the same in all of them:

```
kit.css         The brand design system: tokens, the four gradients, type, panels, fields, buttons, nav, toasts, dialog.
                Everything is scoped under .mk-app. Apps import it before their own stylesheet.
codec.ts        Versioned storage format { app, v, savedAt, data }: migrations, backup parse/serialize,
                typed errors (BackupFormatError, FutureVersionError) and a never-throws validation toolkit.
persist.ts      createPersistentStore(): local-first state over localStorage with debounced writes, flush on
                hide/close, save status, quota and corrupt-data handling, read-only mode for newer data, undo,
                cross-tab sync and drafts. Exposes React hooks via useSyncExternalStore.
status.tsx      SaveIndicator, StatusToast (undo and save errors) and an ErrorBoundary with a rescue download.
ui.tsx          Small accessible building blocks: Panel, Field, Button, Chip, ProgressBar, Stat, AddRow and more.
BackupPanel.tsx Download, restore from file and paste-to-restore, for any app's codec.
download.ts     File download and size-checked file reading.
hooks.ts        useIsClient, useHash, usePrefersReducedMotion.
icon-art.tsx    App icon and manifest artwork: a Bebas monogram on the signature gradient.
assets/         Bebas Neue (SIL OFL), used only to render icons at build time.
__tests__/      Unit tests for the codec and the store engine.
```

## Adding an app

1. Define the data model and `sanitizeState` with the codec toolkit, then `createCodec({ app, version, migrations, sanitize })`.
2. `createPersistentStore({ key, seed, decode: codec.decode, encode: (s) => codec.encode(s) })`.
3. Wrap the UI in `<div className="mk-app">`, import `@/app/_kit/kit.css`, and mount `SaveIndicator`, `StatusToast` and `ErrorBoundary` from `status.tsx`.
4. Add the route to `BARE_ROUTES` in `app/components/SiteChrome.tsx`, set `robots: noindex`, and keep it out of the sitemap.
5. Add an e2e spec that runs axe on every section, as `e2e/unlimited.spec.ts` and `e2e/workday.spec.ts` do.

Changes here affect every app: run the whole unit and e2e suite before merging.
