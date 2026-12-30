import { expect, test } from "@playwright/test";
import { KOBOLD, mockSpeech, setUp } from "./helpers";

test("the daily session runs from start to finish and is remembered", async ({ page }) => {
  await setUp(page);
  await page.goto("/session");
  for (let i = 0; i < 5; i++) {
    await page.locator("button.choice").first().click();
    await page.getByRole("button", { name: "Next", exact: true }).click();
  }
  await page.getByRole("button", { name: "Answer and record" }).click();
  await page.waitForTimeout(800);
  await page.getByRole("button", { name: "I’ve finished" }).click();
  await expect(page.locator("audio")).toBeVisible();
  await page.getByRole("button", { name: "Good", exact: true }).click();
  for (let i = 0; i < 5; i++) {
    await page.getByRole("button", { name: "Show the answer" }).click();
    await page.getByRole("button", { name: "I knew it" }).click();
  }
  await expect(page.getByRole("heading", { name: "Session done" })).toBeVisible();
  await page.getByRole("link", { name: "Back to Today" }).click();
  await expect(page.getByText("Done for today")).toBeVisible();
});

test("a test is marked, shows the answers, and counts in a practice run", async ({ page }) => {
  await setUp(page);
  await page.goto("/simulations");
  await page.getByLabel("Practice for").selectOption(KOBOLD);
  await page.getByRole("button", { name: "Start a run" }).click();
  await expect(page.getByText("0 of 6 passed")).toBeVisible();

  await page.goto("/train/technical");
  await page.getByRole("button", { name: "Start Mining" }).click();
  for (const answer of [/Random splits leak/, /A ranked hypothesis/, /Sampling bias that/]) {
    await page.getByRole("button", { name: answer }).click();
    await page.getByRole("button", { name: "Next", exact: true }).click();
  }
  await page.getByLabel("Your answer").fill("Data is sparse and sampling has bias, so I would validate with spatial blocks and ask a domain expert. Nearby holes cause leakage, so I would show uncertainty and drill to confirm before spending.");
  await page.getByRole("button", { name: "Finish" }).click();
  await expect(page.getByText("You reached the 75% target.")).toBeVisible();
  await expect(page.getByText("This score only looks for key words")).toBeVisible();

  await page.goto("/simulations");
  await expect(page.getByText("1 of 6 passed")).toBeVisible();
});

test("a test sends itself when the time runs out", async ({ page }) => {
  await setUp(page);
  await page.clock.install();
  await page.goto("/train/aptitude");
  await page.getByRole("button", { name: "Start Logical" }).click();
  await page.locator("button.choice").first().click();
  await page.clock.runFor(8 * 60_000 + 2000);
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
});

test("spoken answers come back with the hard ones first", async ({ page }) => {
  await setUp(page);
  await page.goto("/train/speaking");
  const first = "Tell me about yourself.";
  await expect(page.getByText(first)).toBeVisible();
  await mockSpeech(page);
  const saved = page.waitForResponse("**/api/practice");
  await page.getByRole("button", { name: "Good", exact: true }).click();
  await saved;
  await page.reload();
  await expect(page.getByText(first)).toBeHidden();
});

test("a mock interview asks about the CV and can be marked", async ({ page }) => {
  await setUp(page);
  await page.goto("/train/interviews");
  await page.getByLabel("Your CV (optional)").fill("Built a stock system for a pharmacy in Kitwe and trained the staff who use it.");
  await page.getByRole("button", { name: "Start the interview" }).click();
  await expect(page.getByText("Built a stock system for a pharmacy")).toBeVisible();
  for (let i = 0; i < 2; i++) {
    await page.getByLabel("Your answer").fill("I built it because 40 orders went missing each week. I chose a simple database over a bigger one, since the risk was losing records, and we cut the losses to two.");
    await page.getByRole("button", { name: "Send answer" }).click();
    await expect(page.getByText(`${i + 1} of 5 answers`)).toBeVisible();
    await expect(page.getByText("One moment…")).toBeHidden();
  }
  await page.getByRole("button", { name: "Finish" }).click();
  await expect(page.getByRole("heading", { name: "Work on this next" })).toBeVisible();
});

test("Python runs, stops endless loops, and explains a failure", async ({ page }) => {
  test.skip(!process.env.CI, "needs cdn.jsdelivr.net");
  await setUp(page);
  await page.goto("/train/coding");
  const run = page.getByRole("button", { name: "Run the tests" });
  await page.getByLabel("Your Python").fill("def common_word(text):\n    return 1");
  await run.click();
  await expect(page.getByText("but should give").first()).toBeVisible({ timeout: 60_000 });
  await page.getByLabel("Your Python").fill("while True:\n    pass");
  await run.click();
  await expect(page.getByText("more than 5 seconds")).toBeVisible({ timeout: 60_000 });
});
