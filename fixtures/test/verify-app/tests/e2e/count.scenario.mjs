export const scenario = { id: "SC-01", title: "Count once", criteria: ["AC-001"], phone: true };

export default async function run({ page, baseUrl, env, step, check }) {
  await page.goto(baseUrl);
  await check("the greeting comes from ci.json env", async () => (await page.locator("h1").innerText()) === `${env.GREETING} verifier`);
  await step("Step 1", "Open the page.", 200);
  await page.click("text=Add one");
  await page.waitForLoadState("load");
  await check("the count shows 1", async () => (await page.locator("#count").innerText()) === "Count: 1");
  await check("a deliberately wrong expectation fails", async () => (await page.locator("#count").innerText()) === "Count: 2");
  // Checks that assert by throwing and return nothing, as many scenarios do.
  await check("a check that throws only when the count is wrong passes", async () => {
    if ((await page.locator("#count").innerText()) !== "Count: 1") throw new Error("the count is not 1");
  });
  await check("a check that throws fails", async () => {
    if ((await page.locator("#count").innerText()) !== "Count: 2") throw new Error("the count is not 2");
  });
}
