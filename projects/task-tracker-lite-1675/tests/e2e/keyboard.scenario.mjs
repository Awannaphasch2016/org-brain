// Keyboard-only use with a visible focus indicator (AC-050, keyboard part). Uses only Tab, typing
// and Enter on buttons and form fields, which every browser reaches with Tab; an address is typed
// as a person would. The automated WCAG 2.1 A and AA check runs in the proof workflow (P-006).
export const scenario = {
  id: 'E2E-KEYBOARD',
  title: 'Create a task and sign out by keyboard only',
  criteria: ['AC-050'],
  phone: false,
};

export default async function run({ page, baseUrl, step, check }) {
  const focused = () => page.evaluate(() => {
    const el = document.activeElement;
    if (!el) return { name: '', id: '', outline: 'none' };
    const style = getComputedStyle(el);
    return {
      name: (el.getAttribute('aria-label') || el.textContent || '').trim(),
      id: el.id || '',
      tag: el.tagName.toLowerCase(),
      outline: style.outlineStyle === 'none' || style.outlineWidth === '0px' ? 'none' : style.outlineStyle,
    };
  });
  const tabTo = async (match, limit = 40) => {
    for (let i = 0; i < limit; i += 1) {
      await page.keyboard.press('Tab');
      const f = await focused();
      if (match(f)) return f;
    }
    return null;
  };

  await step('AC-050 · NFR-006', 'Sign in as Member A using only Tab and Enter.');
  await page.goto(`${baseUrl}/signin`);
  const signInButton = await tabTo((f) => f.tag === 'button' && f.name === 'Sign in as Member A');
  await check('Tab reaches "Sign in as Member A" and its focus is visible', async () => !!signInButton && signInButton.outline !== 'none');
  await page.keyboard.press('Enter');
  await page.waitForURL((u) => u.pathname === '/tasks');
  await check('Enter signs Member A in', async () => new URL(page.url()).pathname === '/tasks');

  await step('AC-050 · NFR-006', 'Open the create form and create a task using only the keyboard.');
  await page.goto(`${baseUrl}/tasks/new`);
  const title = await tabTo((f) => f.id === 'task-title');
  await check('Tab reaches the Title field and its focus is visible', async () => !!title && title.outline !== 'none');
  await page.keyboard.type('Keyboard task');
  await page.keyboard.press('Tab');
  await check('the next Tab goes to Description', async () => (await focused()).id === 'task-description');
  await page.keyboard.type('Typed without a mouse');
  const create = await tabTo((f) => f.tag === 'button' && f.name === 'Create task', 10);
  await check('Tab reaches "Create task" and its focus is visible', async () => !!create && create.outline !== 'none');
  await page.keyboard.press('Enter');
  await page.waitForURL((u) => /^\/tasks\/\d+$/.test(u.pathname));
  await check('the task is created', async () => (await page.getByRole('heading', { level: 1 }).textContent()) === 'Keyboard task');

  await step('AC-050 · NFR-006', 'Sign out using only the keyboard.');
  const signOut = await tabTo((f) => f.tag === 'button' && f.name === 'Sign out');
  await check('Tab reaches "Sign out" and its focus is visible', async () => !!signOut && signOut.outline !== 'none');
  await page.keyboard.press('Enter');
  await page.waitForURL((u) => u.pathname === '/signin');
  await check('Enter signs the person out', async () => new URL(page.url()).pathname === '/signin');
}
