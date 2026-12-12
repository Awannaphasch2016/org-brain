export const scenario = { id: "SC-01", title: "Monday morning", now: "2026-12-14T09:00:00+07:00" };

export default async function run({ page, baseUrl, check }) {
  await page.goto(`${baseUrl}/`);
  await check("the product sees the fixed time", async () => (await page.textContent("#server")) === "2026-12-14T02:00:00.000Z");
  await check("the browser sees the fixed time", async () => (await page.textContent("#browser")) === "2026-12-14T02:00:00.000Z");
}
