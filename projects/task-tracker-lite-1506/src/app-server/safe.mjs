// C-010 thin wrapper: safe() with Next.js's own control-flow re-throw.
import { unstable_rethrow } from 'next/navigation';
import { createSafe } from '../lib/safe-core.mjs';

export const safe = createSafe({ rethrow: unstable_rethrow });
