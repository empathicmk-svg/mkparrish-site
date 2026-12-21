import { expect, test } from "@playwright/test";

// The One Day at a Time couples app: start, check in for both, and it remembers.
test("two partners can check in, answer together and keep it after a reload", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto("/one-day-at-a-time/app");
  await page.getByLabel("Your name").fill("Jordan");
  await page.getByLabel(/Your person/).fill("Sam");
  await page.getByRole("button", { name: /Start today/ }).click();
  await expect(page.getByRole("heading", { name: /Day 1 together/ })).toBeVisible();
  // The site's nav and footer stay out of the app.
  await expect(page.locator("footer")).toHaveCount(0);

  const holder = page.getByRole("group", { name: /holding the phone/i });
  await page.getByRole("button", { name: /Drink water/ }).click();
  await holder.getByRole("button", { name: "Sam" }).click();
  await page.getByRole("button", { name: /A six-second kiss/ }).click();

  await page.getByRole("button", { name: "Ask" }).click();
  await page.getByLabel("Write Sam's answer").fill("The walk.");
  await page.getByRole("button", { name: /Lock in/ }).click();
  await expect(page.getByText(/Hidden until Jordan answers/)).toBeVisible();
  await page.getByRole("button", { name: /Pass the phone to Jordan/ }).click();
  await page.getByLabel("Write Jordan's answer").fill("The coffee.");
  await page.getByRole("button", { name: /Lock in/ }).click();
  await expect(page.getByText("The walk.")).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: "Us" }).click();
  await expect(page.getByText("day together")).toBeVisible();
  await expect(page.getByText("question answered")).toBeVisible();
  expect(errors).toEqual([]);
});
