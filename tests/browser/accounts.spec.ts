import { expect, test, type Page } from "@playwright/test";
import { finishSetup, KOBOLD, setUp } from "./helpers";

// These need a local Supabase, which GitHub Actions starts for each run. Every address and password is made up.
const MAIL = process.env.MAIL_URL;
test.skip(!MAIL, "needs a local Supabase (npx supabase start)");

const PASSWORD = "practice-only-123";
const address = () => `test-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;

async function linkFromEmail(to: string, subject: RegExp): Promise<string> {
  let link = "";
  await expect(async () => {
    const list = await (await fetch(`${MAIL}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}`)).json();
    const found = list.messages.find((m: { Subject: string }) => subject.test(m.Subject));
    expect(found, `an email to ${to}`).toBeTruthy();
    const mail = await (await fetch(`${MAIL}/api/v1/message/${found.ID}`)).json();
    link = (mail.HTML as string).match(/href="([^"]*\/verify[^"]*)"/)![1].replaceAll("&amp;", "&");
  }).toPass({ timeout: 20_000 });
  return link;
}

async function signUp(page: Page, email: string, name = "Mwila Banda") {
  await page.goto("/signup");
  await page.getByLabel("Full name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel(/Password/).fill(PASSWORD);
  await page.getByRole("button", { name: "Create my account" }).click();
  await expect(page).toHaveURL(/\/(dashboard|start)$/);
}

async function signIn(page: Page, email: string, password = PASSWORD) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

test("a guest's work moves into the new account and follows it to another device", async ({ page, browser }) => {
  const email = address();
  await setUp(page, { job: "KoBold" });
  await page.goto(`/applications/${KOBOLD}`);
  let saved = page.waitForResponse("**/api/applications/plan");
  await page.getByLabel("Grade 12 certificate").check();
  await saved;
  await page.goto("/learn/cards");
  await page.getByRole("button", { name: "Show the answer" }).click();
  saved = page.waitForResponse("**/api/practice");
  await page.getByRole("button", { name: "I knew it" }).click();
  await saved;

  const claimed = page.waitForResponse("**/api/account/claim");
  await signUp(page, email);
  // Setup was done as a guest, so it is not asked again.
  await expect(page.getByRole("heading", { name: "Hello, Mwila" })).toBeVisible();
  expect(await (await claimed).json()).toEqual({ ok: true });

  const other = await (await browser.newContext()).newPage();
  await signIn(other, email);
  await expect(other.getByRole("heading", { name: "Hello, Mwila" })).toBeVisible();
  await expect(other.getByText("Documents: 1 of 5")).toBeVisible();
  await other.goto("/readiness");
  await expect(other.getByText("0 lessons, 1 cards known")).toBeVisible();
});

test("a new account without guest work is taken through setup once", async ({ page }) => {
  const email = address();
  await signUp(page, email, "Chanda Phiri");
  await expect(page).toHaveURL(/\/start$/);
  await expect(page.getByLabel("Your name (optional)")).toHaveValue("Chanda Phiri");
  await finishSetup(page, { field: "Economics", job: "Industrial Development" });
  await page.getByRole("button", { name: "Go to Today" }).click();
  await expect(page.getByRole("heading", { name: "Hello, Chanda" })).toBeVisible();
  await page.reload();
  await expect(page).toHaveURL(/\/dashboard$/);
});

test("one address can have only one account", async ({ page, browser }) => {
  const email = address();
  await signUp(page, email);
  const other = await (await browser.newContext()).newPage();
  await other.goto("/signup");
  await other.getByLabel("Full name").fill("Someone Else");
  await other.getByLabel("Email").fill(email);
  await other.getByLabel(/Password/).fill("another-password-789");
  await other.getByRole("button", { name: "Create my account" }).click();
  await expect(other.getByText("There is already an account with this email.")).toBeVisible();
});

test("results, documents and drafts are saved to the account, and private to it", async ({ page, browser }) => {
  const email = address();
  await signUp(page, email);
  await finishSetup(page, { job: "Stanbic" });

  await page.goto("/simulations");
  await page.getByRole("button", { name: "Start a run" }).click();
  await expect(page.getByText("0 of 5 passed")).toBeVisible();

  await page.goto("/train/aptitude");
  await page.getByRole("button", { name: "Start Numerical" }).click();
  for (const answer of ["27.2%", "50%", "ZMW 30,000", "400", "ZMW 132,250", "6.25%"]) {
    await page.getByRole("button", { name: answer, exact: true }).click();
    const more = page.getByRole("button", { name: "Next", exact: true });
    if (await more.isVisible()) await more.click();
  }
  await page.getByRole("button", { name: "Finish" }).click();
  await expect(page.getByText("You reached the 75% target.")).toBeVisible();
  await expect(page.getByText("wasn’t saved")).toHaveCount(0);

  await page.goto("/studio?programme=stanbic-bank-graduate-trainee");
  await page.getByRole("button", { name: "Paste text instead" }).click();
  await page.getByLabel("Paste the text").fill("Built a clinic booking app in Ndola for 200 patients a week.");
  await page.getByRole("button", { name: "Save document" }).click();
  await expect(page.getByText("Saved. Only you can open it.")).toBeVisible();
  await page.getByLabel("Your draft").fill("My own first sentence.");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText("Saved to your account as version 1.")).toBeVisible();

  await page.goto("/train/interviews");
  await page.getByRole("button", { name: "Start the interview" }).click();
  await page.getByLabel("Your answer").fill("I built it because 200 patients queued each week. I chose text messages over an app, since the risk was people without data, and we halved the wait.");
  await page.getByRole("button", { name: "Send answer" }).click();
  await expect(page.getByText("One moment…")).toBeHidden();
  await page.getByRole("button", { name: "Finish" }).click();
  await expect(page.getByRole("heading", { name: "Work on this next" })).toBeVisible();

  const other = await (await browser.newContext()).newPage();
  await signIn(other, email);
  await expect(other.getByRole("heading", { name: "Hello, Mwila" })).toBeVisible();
  await other.goto("/simulations");
  await expect(other.getByText("1 of 5 passed")).toBeVisible();
  await other.goto("/studio?programme=stanbic-bank-graduate-trainee");
  await expect(other.getByLabel("Your draft")).toHaveValue("My own first sentence.");
  await other.goto("/train/interviews");
  await expect(other.getByLabel("Your CV (optional)")).toHaveValue(/clinic booking app/);
  await other.goto("/readiness");
  await expect(other.getByText("Last 1 interviews")).toBeVisible();

  const stranger = await (await browser.newContext()).newPage();
  await signUp(stranger, address(), "Someone Else");
  await expect(stranger).toHaveURL(/\/start$/);
  const theirs = await (await stranger.request.get("/api/applications/documents")).json();
  expect(theirs.documents).toEqual([]);
});

test("a forgotten password can be changed, and signing out works", async ({ page }) => {
  const email = address();
  await signUp(page, email);
  await finishSetup(page);
  await page.goto("/dashboard");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("heading", { name: "Practice the job process before it counts." })).toBeVisible();

  await page.waitForTimeout(1200);
  await page.goto("/reset");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send the link" }).click();
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();
  await page.goto(await linkFromEmail(email, /reset|recover/i));
  await page.getByLabel(/New password/).fill("a-different-one-456");
  await page.getByRole("button", { name: "Save password" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.context().clearCookies();
  await signIn(page, email);
  await expect(page.getByText("That email and password don’t match.")).toBeVisible();
  await signIn(page, email, "a-different-one-456");
  await expect(page).toHaveURL(/\/dashboard$/);
});
