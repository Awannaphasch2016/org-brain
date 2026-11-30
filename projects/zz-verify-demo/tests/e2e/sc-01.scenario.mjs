export const scenario = { id: "SC-01", title: "UAT acceptance walkthrough", criteria: ["AC-002", "AC-003", "AC-004", "AC-008", "AC-009", "AC-012", "AC-013", "AC-016", "AC-005"], phone: true };

async function signIn(page, email, password) {
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", password);
  await page.click('button:has-text("Sign in")');
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(800);
}

export default async function run({ page, baseUrl, env, step, check }) {
  const email = env.ACCOUNT_EMAIL;
  const password = env.ACCOUNT_PASSWORD;
  await page.goto(`${baseUrl}/`);
  await page.waitForLoadState("networkidle");
  await check("1. a visitor is sent to the sign-in page", async () => page.url().endsWith("/sign-in"));
  await step("Step 1 · FR-002", "Open the task list without signing in: the sign-in page is shown.");
  await signIn(page, email, "wrong-password");
  await check("2. a wrong password shows the generic message", async () => (await page.getByText("Email or password is incorrect").count()) > 0);
  await step("Step 2 · FR-004", "A wrong password shows “Email or password is incorrect”.");
  await signIn(page, email, password);
  await check("3. the empty list shows “No tasks yet”", async () => (await page.getByText("No tasks yet").count()) > 0);
  await step("Step 3 · FR-003, FR-012", "Sign in. The list shows “No tasks yet”.");
  await page.click('a:has-text("Create a task")');
  await page.waitForLoadState("networkidle");
  await page.click('button:has-text("Save task")');
  await page.waitForTimeout(800);
  await check("4. an empty title shows a field message", async () => (await page.locator("#title-error").count()) === 1);
  await step("Step 4 · FR-009", "An empty title shows a message and saves nothing.");
  for (const [title, description] of [["Prepare report", "Q4 figures"], ["Book venue", ""]]) {
    await page.goto(`${baseUrl}/tasks/new`);
    await page.waitForLoadState("networkidle");
    await page.fill("input[name=title]", title);
    if (description) await page.fill("textarea[name=description]", description);
    await page.click('button:has-text("Save task")');
    await page.waitForURL(`${baseUrl}/`);
    await page.waitForLoadState("networkidle");
  }
  const items = await page.locator("ul.tasks li").allInnerTexts();
  await check("5. newest first, both “To do”", async () => items.length === 2 && /Book venue/.test(items[0]) && /Prepare report/.test(items[1]) && items.every((item) => /To do/.test(item)));
  await step("Step 5 · FR-008, FR-011", "Create A and B: the list shows B, then A, both “To do”.");
  await page.locator('a:has-text("Prepare report")').first().click();
  await page.waitForSelector("select[name=status]");
  await check("6. the detail shows title, description, status and date", async () => /Q4 figures/.test(await page.locator("article").innerText()) && (await page.locator("article time").count()) === 1);
  await step("Step 6 · FR-013", "Open A: title, description, status and creation date are shown.");
  for (const label of ["In progress", "Done"]) {
    await page.selectOption("select[name=status]", { label });
    await page.click('button:has-text("Save status")');
    await page.waitForTimeout(1200);
    await check(`7. the status is saved as “${label}”`, async () => (await page.locator("article dd").first().innerText()).includes(label));
    await check(`7. the status control still shows “${label}” after saving`, async () => (await page.$eval("select[name=status]", (el) => el.options[el.selectedIndex].text)) === label);
    await step("Step 7 · FR-015", `Change A to “${label}” and save.`);
  }
  await page.click('button:has-text("Sign out")');
  await page.waitForURL(/\/sign-in/);
  await check("8. signing out returns to sign-in", async () => page.url().endsWith("/sign-in"));
  await signIn(page, email, password);
  const after = await page.locator("ul.tasks li").allInnerTexts();
  await check("Expected: B “To do” and A “Done” after signing in again", async () => /Book venue[\s\S]*To do/.test(after[0] ?? "") && /Prepare report[\s\S]*Done/.test(after[1] ?? ""));
  await step("Expected result · FR-018", "Sign in again: B “To do”, A “Done”. The data is kept.", 2500);
}
