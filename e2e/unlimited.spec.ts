import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

const SECTIONS = [
  ["me", "Me, today"],
  ["vision", "The life I'm stepping into"],
  ["plan", "One season at a time"],
  ["release", "The tears, the fights, the love that will always remain."],
  ["glow", "Makeup, clothes, shoes"],
  ["dates", "Romance on purpose"],
  ["learn", "AI and code in 12 weeks"],
  ["apps", "My apps, sorted"],
  ["journal", null], // the heading is the day's journal prompt
] as const;

// Third-party scripts (analytics) can't load in every environment; they're not the app.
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
  await page.goto(`/unlimited${hash ? `#${hash}` : ""}`);
  await expect(page.getByRole("heading", { level: 1, name: /Me, Unlimited/i })).toBeVisible();
}

async function waitForSave(page: Page) {
  await expect(page.getByText("Saved on this device")).toBeVisible();
}

test("every section renders, without errors, overflow or serious accessibility issues", async ({ page }) => {
  const errors = collectErrors(page);
  await open(page);
  for (const [hash, heading] of SECTIONS) {
    await page.evaluate((h) => (location.hash = h), hash);
    const h2 = page.locator("#section-title");
    await expect(h2).toBeAttached();
    if (heading) await expect(h2).toHaveText(heading);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${hash} overflows`).toBe(true);
    const axe = await new AxeBuilder({ page }).include(".mk-app").analyze();
    const serious = axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${hash}: ${v.id} (${v.nodes.length}) ${v.help}`)).toEqual([]);
  }
  expect(errors).toEqual([]);
});

test("is private: not indexed, no site chrome", async ({ page }) => {
  await open(page);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.locator("body > header.fixed")).toHaveCount(0);
});

test("section links move focus to the new section's heading", async ({ page }) => {
  await open(page);
  await page.getByRole("link", { name: "Plan", exact: true }).click();
  await expect(page.locator("#section-title")).toBeFocused();
  await expect(page.getByRole("link", { name: "Plan", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(page).toHaveTitle(/Plan · Me, Unlimited/);
});

test("check-ins and the word of the year survive a reload", async ({ page }) => {
  await open(page);
  await page.getByLabel("My word for 2027").fill("Freedom");
  await page.getByRole("button", { name: "Calm" }).click();
  await page.getByRole("checkbox", { name: "7+ hours of sleep" }).check();
  await waitForSave(page);
  await page.reload();
  await expect(page.getByLabel("My word for 2027")).toHaveValue("Freedom");
  await expect(page.getByRole("button", { name: "Calm" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("checkbox", { name: "7+ hours of sleep" })).toBeChecked();
});

test("a vision board tile can be edited in the dialog", async ({ page }) => {
  await open(page, "vision");
  await page.getByRole("button", { name: /^Edit: Home with my love/ }).click();
  const dialog = page.getByRole("dialog", { name: "Edit this dream" });
  await expect(dialog).toBeVisible();
  await dialog.getByLabel("Dream", { exact: true }).fill("Our first home");
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog).toBeHidden();
  await waitForSave(page);
  await page.reload();
  await expect(page.getByRole("button", { name: /^Edit: Our first home/ })).toBeVisible();
});

test("deleting a plan step can be undone", async ({ page }) => {
  await open(page, "plan");
  await page.getByRole("button", { name: "Delete step: Choose a move-in date" }).click();
  await expect(page.getByText("Choose a move-in date", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText("Choose a move-in date", { exact: true })).toBeVisible();
});

test("journal entries save and can be searched", async ({ page }) => {
  await open(page, "journal");
  await page.getByLabel("Write freely").fill("Today I chose myself.");
  await page.getByLabel(/grateful for/).fill("Sunshine");
  await page.getByRole("button", { name: "Save entry" }).click();
  await expect(page.getByText("Today I chose myself.")).toBeVisible();
  await page.getByLabel("Search my journal").fill("sunshine");
  await expect(page.locator("article")).toHaveCount(1);
  await page.getByLabel("Search my journal").fill("nothing like this");
  await expect(page.getByText("No entries match that search.")).toBeVisible();
});

test("a downloaded backup restores everything", async ({ page }) => {
  await open(page);
  await page.getByLabel("My word for 2027").fill("Backed up");
  await page.evaluate(() => (location.hash = "journal"));

  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download backup" }).click()]);
  expect(download.suggestedFilename()).toMatch(/^me-unlimited-backup-\d{4}-\d{2}-\d{2}\.json$/);
  const file = await download.path();
  expect(JSON.parse(await readFile(file, "utf8"))).toMatchObject({ app: "me-unlimited", v: 2, data: { word: "Backed up" } });

  await page.getByLabel("My word for 2027").fill("Changed");
  const [chooser] = await Promise.all([page.waitForEvent("filechooser"), page.getByRole("button", { name: "Restore from file" }).click()]);
  await chooser.setFiles(file);
  await expect(page.getByLabel("My word for 2027")).toHaveValue("Backed up");
  await expect(page.getByText(/Backup restored/).first()).toBeVisible();
});

test("data saved by the first release is migrated, not lost", async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "1");
    localStorage.clear();
    localStorage.setItem(
      "meUnlimited.v1",
      JSON.stringify({ word: "Legacy", tiles: [{ id: "t1", k: "car", title: "Old tile", why: "", step: "", pct: 30 }], plan: [] }),
    );
  });
  await open(page, "vision");
  await expect(page.getByLabel("My word for 2027")).toHaveValue("Legacy");
  await expect(page.getByRole("button", { name: /^Edit: Old tile.*30%/ })).toBeVisible();
  await waitForSave(page);
  const keys = await page.evaluate(() => ({ v2: localStorage.getItem("meUnlimited"), v1: localStorage.getItem("meUnlimited.v1") }));
  expect(JSON.parse(keys.v2 ?? "{}")).toMatchObject({ v: 2, data: { word: "Legacy" } });
  expect(keys.v1).toBeNull();
});
