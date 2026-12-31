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

export async function answerInterview(page: Page, times: number, already = 0) {
  const answers = [
    "I built it because 40 orders went missing each week. I chose a simple database over a bigger one, since the risk was losing records, and we cut the losses to two.",
    "I tested it with three branches first, because a mistake in one place is cheaper than in all of them. If it had failed, I would have gone back to paper the same day.",
    "I learned to ask the staff earlier. I had planned ten screens and they needed four, so next time I would watch people work for a morning before writing any code at all.",
  ];
  for (let i = already; i < already + times; i++) {
    await page.getByLabel("Your answer").fill(answers[i % answers.length]);
    await page.getByRole("button", { name: "Send answer" }).click();
    await expect(page.getByText(`${i + 1} of 5 answers`)).toBeVisible();
    await expect(page.getByText("One moment…")).toBeHidden();
  }
}
