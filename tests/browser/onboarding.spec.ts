import { expect, test } from "@playwright/test";
import { next, setUp } from "./helpers";

test("a new visitor is set up in five steps and told where to start", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/start$/);
  await expect(page.getByRole("button", { name: "Continue" })).toBeDisabled();

  await page.getByRole("button", { name: "Banking & Finance" }).click();
  await page.getByLabel("Your name (optional)").fill("Mwila Banda");
  await next(page);

  await page.getByRole("button", { name: "Access Bank Zambia" }).click();
  await next(page);

  await expect(page.getByText("Step 3 of 5")).toBeVisible();
  await page.getByLabel("CV", { exact: true }).check();
  await next(page);

  await page.getByRole("button", { name: "The tests" }).click();
  await next(page);

  await page.getByRole("button", { name: "Start the questions" }).click();
  for (let i = 1; i <= 6; i++) {
    await expect(page.getByRole("heading", { name: `Question ${i} of 6` })).toBeVisible();
    await page.locator("button.choice").first().click();
    await page.getByRole("button", { name: i < 6 ? "Next question" : "See where to start" }).click();
  }

  await expect(page.getByRole("heading", { name: "You’re set, Mwila" })).toBeVisible();
  await expect(page.getByText("3 still to get")).toBeVisible();
  await expect(page.getByText("of 2 correct")).toHaveCount(3);

  await page.getByRole("button", { name: "Go to Today" }).click();
  await expect(page.getByRole("heading", { name: "Hello, Mwila" })).toBeVisible();
  await expect(page.getByText("Documents: 1 of 4")).toBeVisible();

  await page.goto("/readiness");
  await expect(page.getByText("1 of 4 core documents")).toBeVisible();
});

test("someone without a job skips the papers and can change the setup later", async ({ page }) => {
  await setUp(page, { field: "Marketing", worry: "The interview" });
  await expect(page.getByRole("heading", { name: "Start here: answer one question aloud" })).toBeVisible();
  await page.getByRole("link", { name: "Start speaking" }).click();
  await expect(page.getByRole("heading", { name: "Answer aloud", level: 1 })).toBeVisible();

  await page.goto("/start");
  await expect(page.getByRole("heading", { name: "Change your setup" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Marketing" })).toHaveAttribute("aria-pressed", "true");
});

test("going back keeps the answers, and a failed save loses nothing", async ({ page }) => {
  await page.goto("/start");
  await page.getByRole("button", { name: "Economics" }).click();
  await next(page);
  await page.getByRole("button", { name: "Zanaco" }).click();
  await next(page);
  await page.getByLabel("NRC").check();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByRole("button", { name: "Zanaco" })).toHaveAttribute("aria-pressed", "true");
  await next(page);
  await expect(page.getByLabel("NRC")).toBeChecked();
  await next(page);
  await page.getByRole("button", { name: "The paperwork" }).click();
  await next(page);

  await page.route("**/api/applications/plan", (r) => r.abort());
  await page.getByRole("button", { name: "Skip them" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "didn’t save" })).toBeVisible();
  await page.unroute("**/api/applications/plan");
  await page.getByRole("button", { name: "Skip them" }).click();
  await expect(page.getByRole("heading", { name: "Start here: get your papers ready" })).toBeVisible();
});
