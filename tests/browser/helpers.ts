import { expect, type Page } from "@playwright/test";

export const KOBOLD = "kobold-metals-2027-internship";

/** Setup as a guest, without the starting check. */
export async function setUp(page: Page, opts: { field?: string; job?: string; worry?: string } = {}) {
  await page.goto("/start");
  await finishSetup(page, opts);
}

export async function finishSetup(page: Page, { field = "Software Engineering", job, worry = "The tests" }: { field?: string; job?: string; worry?: string } = {}) {
  await page.getByRole("button", { name: field }).click();
  await next(page);
  if (job) await page.getByRole("button", { name: job }).click();
  await next(page);
  if (job) await next(page);
  await page.getByRole("button", { name: worry }).click();
  await next(page);
  await page.getByRole("button", { name: "Skip them" }).click();
  await expect(page.getByRole("heading", { name: /You’re set/ })).toBeVisible();
}

export const next = (page: Page) => page.getByRole("button", { name: "Continue", exact: true }).click();

export async function mockSpeech(page: Page) {
  await page.getByRole("button", { name: "Answer without recording" }).click();
  await page.getByRole("button", { name: "I’ve finished" }).click();
}
