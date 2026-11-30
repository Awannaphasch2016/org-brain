export const scenario = { id: "SC-02", title: "First use survives a redeploy", criteria: ["AC-020", "AC-031"] };

export default async function run({ page, baseUrl, env, step, check, redeploy }) {
  await page.goto(`${baseUrl}/sign-in`);
  await page.fill("input[name=email]", env.ACCOUNT_EMAIL);
  await page.fill("input[name=password]", env.ACCOUNT_PASSWORD);
  await page.click('button:has-text("Sign in")');
  await page.waitForLoadState("networkidle");
  await page.goto(`${baseUrl}/tasks/new`);
  await page.fill("input[name=title]", "First task");
  await page.click('button:has-text("Save task")');
  await page.waitForURL(`${baseUrl}/`);
  await check("2. “First task” is listed", async () => /First task/.test(await page.locator("ul.tasks").innerText()));
  await step("Step 2 · FR-008", "Create “First task”.");
  await redeploy();
  await page.goto(`${baseUrl}/`);
  await page.waitForLoadState("networkidle");
  if (page.url().endsWith("/sign-in")) {
    await page.fill("input[name=email]", env.ACCOUNT_EMAIL);
    await page.fill("input[name=password]", env.ACCOUNT_PASSWORD);
    await page.click('button:has-text("Sign in")');
    await page.waitForLoadState("networkidle");
  }
  await check("Expected: “First task” survives the redeploy", async () => /First task/.test(await page.locator("ul.tasks").innerText()));
  await step("Expected result · FR-018, FR-023", "After a redeploy, “First task” is still listed.", 2500);
}
