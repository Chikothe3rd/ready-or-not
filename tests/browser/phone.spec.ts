import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { setUp } from "./helpers";

const PAGES = [
  "/", "/start", "/dashboard", "/session", "/opportunities", "/opportunities/idc-2027-junior-analyst", "/applications", "/applications/stanbic-bank-graduate-trainee",
  "/studio", "/train", "/train/aptitude", "/train/speaking", "/train/coding", "/train/interviews", "/simulations", "/readiness",
  "/learn", "/learn/software-engineering", "/learn/economics", "/learn/mining-geology-ai", "/learn/cards", "/login", "/signup", "/reset",
];

test("every page fits a small phone and passes the accessibility check", async ({ page }) => {
  test.setTimeout(180_000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await setUp(page, { job: "Stanbic" });
  for (const path of PAGES) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await page.waitForLoadState("networkidle");
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect.soft(width, `${path} is wider than the screen`).toBeLessThanOrEqual(360);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect.soft(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`), path).toEqual([]);
  }
  expect(errors).toEqual([]);
});
