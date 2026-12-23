# /workday — Workday

A private day planner at `mkparrish.com/workday` for organizing work (the workplace name defaults to Organized Therapy and can be changed in Settings). It brings three things into one place:

- **Calendar:** client sessions, consultations, move days, product shopping, admin and personal plans, in a week view. Entries can repeat weekly, overlaps are flagged, and a day or week exports to the phone's own calendar (`.ics`) with a 30-minute reminder.
- **Clients:** each organizing project moves through Consult → Plan → Schedule → Optimize → Done, with hours done against the quote, product spend against the budget, and purchases that are owed back.
- **Budget:** pay comes straight from the calendar (paid entries marked done, at the hourly rate, plus tips). Other income and spending are added by hand against a plan per category. It also shows mileage, money owed back and savings goals.

It is shared by link only: not in the nav, the sitemap or search results (`robots: noindex`), and it installs on a phone's home screen as its own app.

**Privacy model:** there is no backend. Everything is stored in the person's own browser (`localStorage`) and never leaves the device. The repository is public, so no real client or personal data belongs in code. The form suggests first names or initials for clients.

## Layout

```
page.tsx            Server entry: metadata, robots, manifest, theme colour
WorkdayApp.tsx      Client shell: header, section nav, focus management, error boundary, toasts, entry dialog
workday.css         Styles only this app needs (the brand system is ../_kit/kit.css)
lib/
  schema.ts         Types, seed, never-throws sanitizer, codec (app "mk-workday", v1), backup format
  store.ts          This app's configuration of the shared store (../_kit/persist.ts), key "mkWorkday"
  actions.ts        Every change as a pure function, including the example week
  selectors.ts      Derived figures: day/week/month summaries, project stats, overlaps, what's next
  money.ts          Whole-cent parsing, formatting, pay and mileage maths
  dates.ts          Local YYYY-MM-DD keys, weeks, months, times as minutes after midnight
  ics.ts            RFC 5545 export: escaping, 75-octet folding, CRLF, floating local times, alarms
  content.ts        Entry kinds, project stages, default budget categories
  useToday.ts       Live "today" and current minute (rolls over at midnight and on returning to the app)
components/         Entry dialog, entry card, money input
views/              Today, Calendar, Clients, Budget, Settings
lib/__tests__/      Unit tests, run in several time zones during development
../../e2e/workday.spec.ts   Playwright end-to-end and axe tests (desktop and phone)
```

## Rules the code keeps

- **Money is integer cents** everywhere; only formatting converts to dollars. Typed amounts go through `parseMoney`, which rejects anything ambiguous.
- **Dates are local day keys and times are minutes**, so nothing depends on time zones or daylight saving. `.ics` times are floating (no zone), which keeps a 9:00 AM session at 9:00 AM on the phone.
- **Nothing derived is stored.** Pay, totals and progress are worked out from entries on every render, so they can't drift.
- **Deleting is safe.** Removing a project unlinks its calendar entries, removing a category keeps its transactions as uncategorized, and every removal can be undone.

## Changing the data shape

Bump `SCHEMA_VERSION` in `lib/schema.ts`, add a migration to the codec, update `sanitizeState`, and add a test with a fixture of the old shape. See `app/unlimited/README.md` for rollback behaviour, which is shared.

## Helping someone recover data

Settings → Keep my data safe has download, restore from file and paste. If a section crashes, its error screen offers Download my data, which saves the raw stored JSON.

## Checks

```bash
npm run lint && npm run typecheck && npm run format:check
npm test
npm run build
npm run test:e2e
```
