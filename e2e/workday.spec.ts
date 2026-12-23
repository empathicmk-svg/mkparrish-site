import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

// A fixed local "now" (Wednesday 23 December 2026, 8:30 AM) so dates, weeks and
// greetings are the same on every run. Timers still run normally.
const NOW = new Date(2026, 11, 23, 8, 30);

const SECTIONS = [
  ["today", "Good morning"],
  ["calendar", "The week"],
  ["clients", "Projects"],
  ["budget", "Money"],
  ["settings", "Make it yours"],
] as const;

const IGNORED = /_vercel\/insights|vercel-scripts|metricool|ERR_TUNNEL|net::ERR_|Failed to load resource/;

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error" && !IGNORED.test(m.text())) errors.push(`console: ${m.text()}`);
  });
  return errors;
}

async function open(page: Page, hash = "") {
  await page.clock.setFixedTime(NOW);
  await page.goto(`/workday${hash ? `#${hash}` : ""}`);
  await expect(page.getByRole("heading", { level: 1, name: /My Workday/i })).toBeVisible();
  await expect(page.locator("#section-title")).toBeAttached();
}

const go = (page: Page, hash: string) => page.evaluate((h) => (location.hash = h), hash);
const waitForSave = (page: Page) => expect(page.getByText("Saved on this device")).toBeVisible();

async function setRate(page: Page, dollars: string) {
  await go(page, "settings");
  const rate = page.getByLabel("Hourly rate");
  await rate.fill(dollars);
  await rate.blur();
  await waitForSave(page);
}

test("every section renders, empty and filled in, without errors, overflow or serious accessibility issues", async ({ page }) => {
  const errors = collectErrors(page);
  await open(page);
  for (const pass of ["empty", "example week"]) {
    if (pass === "example week") {
      await go(page, "today");
      await page.getByRole("button", { name: "Show me an example week" }).click();
      await waitForSave(page);
    }
    for (const [hash, heading] of SECTIONS) {
      await go(page, hash);
      await expect(page.locator("#section-title")).toHaveText(heading);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${hash} (${pass}) overflows`).toBe(true);
      const axe = await new AxeBuilder({ page }).include(".mk-app").analyze();
      const serious = axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${hash} (${pass}): ${v.id} (${v.nodes.length}) ${v.help}`)).toEqual([]);
    }
  }
  expect(errors).toEqual([]);
});

test("is private and installable on its own", async ({ page, request }) => {
  await open(page);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.locator("body > header.fixed")).toHaveCount(0);
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/workday/app.webmanifest");
  const manifest = await (await request.get("/workday/app.webmanifest")).json();
  expect(manifest).toMatchObject({ scope: "/workday", start_url: "/workday", display: "standalone" });
  expect((await request.get("/workday/app-icon/512")).headers()["content-type"]).toBe("image/png");
});

test("a session added to the calendar flows into pay and the budget, and survives a reload", async ({ page }) => {
  await open(page);
  await setRate(page, "30");

  await go(page, "today");
  await page.getByRole("button", { name: "Add entry" }).click();
  const dialog = page.getByRole("dialog", { name: "New entry" });
  await dialog.getByLabel("What is it?").fill("Closet session");
  await dialog.getByLabel("Starts").fill("09:00");
  await dialog.getByLabel("Ends").fill("12:30");
  await dialog.getByLabel("Miles driven").fill("14");
  await dialog.getByRole("button", { name: "Add to calendar" }).click();
  await expect(dialog).toBeHidden();

  await expect(page.getByRole("button", { name: /Edit: Closet session/ })).toBeVisible();
  await expect(page.getByText("$105", { exact: true })).toBeVisible(); // 3.5h at $30, booked today

  // Pay counts as earned once the session is marked done.
  await go(page, "budget");
  await expect(page.getByText(/\$105\.00 more is booked this month/)).toBeVisible();
  await go(page, "today");
  await page.getByRole("checkbox", { name: 'Mark "Closet session" done' }).check();
  await waitForSave(page);
  await page.reload();
  await expect(page.getByRole("checkbox", { name: 'Mark "Closet session" done' })).toBeChecked();
  await go(page, "budget");
  const earned = page.locator(".wd-kpis > div").filter({ hasText: "Earned from work" });
  await expect(earned).toContainText("$105");
  await expect(page.locator(".wd-figures").getByText("$9.80")).toBeVisible(); // 14 miles at 70¢
});

test("the entry editor validates times and can delete with undo", async ({ page }) => {
  await open(page, "calendar");
  await page.getByRole("button", { name: "Add entry" }).click();
  const dialog = page.getByRole("dialog", { name: "New entry" });
  await dialog.getByLabel("What is it?").fill("Consult");
  await dialog.getByLabel("Starts").fill("15:00");
  await dialog.getByLabel("Ends").fill("14:00");
  await dialog.getByRole("button", { name: "Add to calendar" }).click();
  await expect(dialog.getByRole("alert")).toHaveText("The end time has to be after the start time.");
  await dialog.getByLabel("Ends").fill("16:00");
  await dialog.getByLabel("Repeat").selectOption("4");
  await dialog.getByRole("button", { name: "Add to calendar" }).click();
  await expect(page.getByRole("button", { name: /Edit: Consult/ })).toHaveCount(1); // this week; the repeats land in later weeks

  await page.getByRole("button", { name: "Next week" }).click();
  await page.getByRole("button", { name: /Edit: Consult/ }).click();
  await page.getByRole("dialog", { name: "Edit entry" }).getByRole("button", { name: "Delete" }).click();
  await expect(page.getByRole("button", { name: /Edit: Consult/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("button", { name: /Edit: Consult/ })).toHaveCount(1);
});

test("the week exports as a calendar file for the phone", async ({ page }) => {
  await open(page, "today");
  await page.getByRole("button", { name: "Show me an example week" }).click();
  await go(page, "calendar");
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Add week to my phone calendar" }).click()]);
  expect(download.suggestedFilename()).toBe("workday-week-2026-12-21.ics");
  const ics = await readFile((await download.path())!, "utf8");
  expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
  expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(6);
  expect(ics).toContain("DTSTART:20261221T090000");
});

test("client projects track product spend and money owed back", async ({ page }) => {
  await open(page, "clients");
  await page.getByLabel("Client").fill("Jordan R.");
  await page.getByLabel("Space").fill("Primary closet");
  await page.getByRole("button", { name: "Add project" }).click();
  await expect(page.getByRole("heading", { name: "Jordan R." })).toBeVisible();

  await page.getByRole("button", { name: "Open Jordan R." }).click();
  const budget = page.getByLabel("Product budget");
  await budget.fill("200");
  await budget.blur();
  await page.getByRole("button", { name: "Optimize", exact: true }).click();
  await expect(page.getByRole("button", { name: "Optimize", exact: true })).toHaveAttribute("aria-pressed", "true");

  await page.getByLabel("Item").fill("Velvet hangers");
  await page.getByLabel("Amount").fill("49.99");
  await page.getByRole("button", { name: "Add purchase for Jordan R." }).click();
  await expect(page.getByText("Owed $49.99")).toBeVisible();
  await expect(page.getByText("Product: $49.99 of $200.00")).toBeVisible();

  await go(page, "budget");
  await expect(page.locator(".wd-figures").getByText("$49.99")).toBeVisible();
  await go(page, "clients");
  await page.getByRole("button", { name: "Open Jordan R." }).click();
  await page.getByRole("button", { name: "Owed to me" }).click();
  await expect(page.getByText("Owed $49.99")).toHaveCount(0);
});

test("spending is tracked against the plan, and removals can be undone", async ({ page }) => {
  await open(page, "budget");
  const groceries = page.getByLabel("Planned for Groceries");
  await groceries.fill("400");
  await groceries.blur();
  await page.getByLabel("Amount", { exact: true }).fill("62.40");
  await page.getByLabel("Category", { exact: true }).selectOption({ label: "Groceries" });
  await page.getByLabel("Note", { exact: true }).fill("Weekly shop");
  await page.getByRole("button", { name: "Add spending" }).click();

  await expect(page.locator(".wd-line").filter({ hasText: "Groceries" })).toContainText("$62.40");
  await expect(page.getByText("$337.60 left of $400.00 planned")).toBeVisible();

  await page.getByRole("button", { name: "Remove Weekly shop" }).click();
  await expect(page.getByText("$400.00 left of $400.00 planned")).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText("$337.60 left of $400.00 planned")).toBeVisible();
});
