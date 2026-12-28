// Owner, 21 Dec 2026 (CD-074): "new command line for this… so you can check
// for these and limit yourself, not like guessing." What the OpenRouter key
// platform agents spend with has used and has left, read from OpenRouter
// itself (GET /api/v1/key), never estimated. With --estimate, the answer is
// a refusal (over_limit) when the spend planned would not fit in what is
// left, less a margin, so a platform agent checks before it spends.
//
//   ob spend show                       usage today, this week, this month, in all; the limit; what is left
//   ob spend show --estimate 1.00       ...and whether a spend of at most $1.00 fits
//
// It reads OPENROUTER_API_KEY from the environment and never prints it. It
// needs no database.
import { expiryNotice } from "../key-expiry.mjs";
import { CommandError } from "./db.mjs";

// What is kept back from the limit, so that calls already running and
// OpenRouter's own lag do not take the key over it.
export const SPEND_MARGIN_USD = 1;

const money = (value) => (value === null || value === undefined ? null : Math.round(Number(value) * 10000) / 10000);

export const spendShow = Object.freeze({
  name: "spend show",
  summary: "What the OpenRouter key has spent (today, this week, this month, in all), its limit and what is left, read from OpenRouter. With --estimate, refuses a planned spend that would not fit.",
  write: false,
  database: false,
  options: [{ name: "estimate", help: "the most the planned work can cost, in US dollars; refused (over_limit) if it does not fit in what is left less the margin" }],
  parse(raw) {
    const value = raw.options.estimate;
    if (value === undefined) return { estimate: null };
    const estimate = Number(value);
    if (!Number.isFinite(estimate) || estimate <= 0) throw new CommandError("invalid_input", `--estimate is the most the planned work can cost in US dollars, such as 1.00 (got "${value}")`);
    return { estimate };
  },
  async read(_db, args, { env, fetch: fetcher }) {
    const key = String(env.OPENROUTER_API_KEY ?? "").trim();
    if (!key) throw new CommandError("missing_openrouter_key", "OPENROUTER_API_KEY is not set. Load it from Doppler (project karant, config platform-defaults) into the environment; never print it.");
    let answer;
    try {
      answer = await fetcher("https://openrouter.ai/api/v1/key", { headers: { authorization: `Bearer ${key}` } });
    } catch (error) {
      throw new CommandError("openrouter_unreachable", `OpenRouter could not be reached: ${error instanceof Error ? error.message : error}`);
    }
    if (!answer.ok) throw new CommandError("openrouter_refused", `OpenRouter answered ${answer.status}; the key may be revoked or expired`);
    // An answer without the key's figures must not read as a key with no limit,
    // or any planned spend would be said to fit.
    const data = (await answer.json().catch(() => null))?.data;
    // OpenRouter says "no limit" with limit null; a limit left out says nothing.
    if (typeof data?.usage !== "number" || (data.limit !== null && typeof data.limit !== "number")) throw new CommandError("openrouter_refused", `OpenRouter answered ${answer.status} without the key's usage and limit, so what is left is not known`);
    const limit = money(data.limit);
    const remaining = limit === null ? null : money(data.limit_remaining ?? limit - Number(data.usage ?? 0));
    const out = {
      source: "openrouter.ai/api/v1/key",
      usage: { today: money(data.usage_daily), thisWeek: money(data.usage_weekly), thisMonth: money(data.usage_monthly), total: money(data.usage) },
      limit,
      remaining,
      limitResets: data.limit_reset ?? null,
      keyExpiresAt: data.expires_at ?? null,
      margin: SPEND_MARGIN_USD,
    };
    // CD-076: a clear signal before the key stops working.
    const notice = expiryNotice({ what: "The OpenRouter key", expiresAt: out.keyExpiresAt, todo: "Tell the owner: make a new key in OpenRouter with the same limit, save it in Doppler as OPENROUTER_API_KEY (project karant, config platform-defaults), then delete the old one." });
    if (notice) out.notice = notice;
    if (args.estimate === null) return out;
    const room = remaining === null ? null : money(remaining - SPEND_MARGIN_USD);
    if (room !== null && args.estimate > room) {
      throw new CommandError("over_limit", `a spend of up to $${args.estimate} does not fit: $${remaining} is left of the $${limit} limit, and $${SPEND_MARGIN_USD} is kept back. Ask the owner before spending, or plan a smaller run`);
    }
    return { ...out, estimate: args.estimate, fits: true, leftAfter: room === null ? null : money(remaining - args.estimate) };
  },
});
