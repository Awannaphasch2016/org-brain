// C-009 `/` (I-1): guard first, then the list with the create form.
import { safe } from '../app-server/safe.mjs';
import { guardPage } from '../app-server/guard.mjs';
import { taskStore } from '../app-server/pg-task-store.mjs';
import { loadHome } from '../lib/pages-core.mjs';
import { homeView, errorView } from './home-view.js';

export const dynamic = 'force-dynamic';

export default async function HomePage({ searchParams }) {
  const sp = (await searchParams) ?? {};
  return safe(
    'page_home',
    async () => {
      const decision = await guardPage();
      const data = await loadHome({ decision, store: taskStore(), notice: sp.notice });
      return homeView(data);
    },
    () => errorView()
  );
}
