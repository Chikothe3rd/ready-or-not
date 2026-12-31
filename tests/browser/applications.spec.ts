import { expect, test } from "@playwright/test";
import { KOBOLD, setUp } from "./helpers";

test("the plan keeps its ticks and dates after a reload", async ({ page }) => {
  await setUp(page, { job: "Stanbic" });
  await page.goto("/applications/stanbic-bank-graduate-trainee");
  const saved = () => page.waitForResponse((r) => r.url().endsWith("/api/applications/plan") && r.ok());
  let wait = saved();
  await page.getByLabel("NRC").check();
  await wait;
  wait = saved();
  await page.getByLabel("Closing date").fill("2030-05-20");
  await wait;
  await page.reload();
  await expect(page.getByLabel("NRC")).toBeChecked();
  await expect(page.getByLabel("Closing date")).toHaveValue("2030-05-20");
  await expect(page.getByText("Submit the form, one day early")).toBeVisible();
});

test("a CV file is read, and a draft comes back", async ({ page }) => {
  await setUp(page, { job: "Stanbic" });
  await page.goto("/studio?programme=stanbic-bank-graduate-trainee");
  await page.getByLabel("File").setInputFiles({ name: "cv.txt", mimeType: "text/plain", buffer: Buffer.from("Built a clinic booking app in Ndola for 200 patients a week.") });
  await page.getByRole("button", { name: "Save document" }).click();
  await expect(page.getByText("Mock interviews can now ask about it")).toBeVisible();
  await page.getByLabel("Your draft").fill("My own first sentence.");
  await page.reload();
  await expect(page.getByLabel("Your draft")).toHaveValue("My own first sentence.");
  await page.goto("/train/interviews");
  await expect(page.getByLabel("Your CV (optional)")).toHaveValue(/clinic booking app/);
});

test("where an employer bans AI, no help is offered and the server refuses it", async ({ page, request }) => {
  await setUp(page);
  await page.goto(`/studio?programme=${KOBOLD}`);
  await expect(page.getByLabel("Your draft")).toBeEnabled();
  await expect(page.getByRole("button", { name: "Check my draft" })).toHaveCount(0);

  const help = await request.post("/api/applications/assist", { data: { programmeSlug: KOBOLD, content: "my statement" } });
  expect(help.status()).toBe(403);
  const defend = { mode: "statement_defence", disciplineSlug: "software-engineering", programmeSlug: KOBOLD, statementText: "my statement" };
  expect((await request.post("/api/interviews/session", { data: defend })).status()).toBe(403);
  expect((await request.post("/api/interviews/session", { data: { ...defend, statementSubmitted: true } })).status()).toBe(200);
});

test("password reset does not promise an email that cannot be sent", async ({ page }) => {
  test.skip(process.env.NEXT_PUBLIC_EMAIL_READY === "1", "email is connected");
  await page.goto("/reset");
  await expect(page.getByRole("heading", { name: "We can’t reset passwords yet" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Send the link" })).toHaveCount(0);
});

test("visitors cannot reach the admin page or make themselves admin", async ({ page, request }) => {
  expect((await page.goto("/admin"))?.status()).toBe(404);
  expect((await request.get("/api/admin")).status()).toBe(403);
  expect((await request.patch("/api/profile", { data: { role: "admin" } })).status()).toBe(403);
});
