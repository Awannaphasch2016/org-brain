// W2-3 (owner-approved foundations plan, 19 Dec 2026): spend reservation in
// production. The UI/UX model test's reserve-then-settle (lib/model-test.mjs)
// made general: no paid model call is sent without a spend reservation, and
// reaching the spend cap stops the work and asks the owner.
//
// How it works:
//   - Before a call is sent, it reserves what it could cost (reserve). The
//     reservation is refused when the spend already charged this period, the
//     reservations still open and this one together would pass the cap. A
//     refused call is not sent: it fails with SpendCapReached, whose stop
//     reason is budget_exhausted.
//   - After the call, the reservation is settled with what it cost (settle):
//     the cost the provider reported, or null when it reported none. Unknown
//     is a value (F2): actual_usd stays null, never 0, and the call is charged
//     against the cap at an estimate (from its tokens and its price, else at
//     its whole reservation), so an unknown cost never passes the cap
//     unseen.
//   - Every call is priced from the platform's database (model_prices,
//     lib/model-prices.mjs, CD-057): the current price of its model on the
//     route's vendor. A model with no price there is refused before it is
//     sent, with no default amount (the owner, 20 Dec 2026, CD-057: "The
//     database should be the single source of truth for pricing").
//   - A call that failed before the provider answered is released: nothing
//     is charged.
//   - Without the platform's database the cap cannot be kept, so every call
//     is refused (fail closed), as the model test did.
//
// Every paid model call of karant.ai goes through one place: the default
// provider of the AI SDK, which lib/harness-runtime.ts wraps with
// reservingProvider (every phase agent, subagent, grader, intelligent-unit
// writer and verifier, the Slack router's calls, and the model test's
// models). tests/spend-reservation.test.mjs checks that no other code makes
// a model of its own.
import { wrapLanguageModel } from "ai";
import { currentPrice, ModelPriceMissing, perMillion, priceKeyOf } from "./model-prices.mjs";
import { MAX_OUTPUT_TOKENS, routeFromEnv } from "./model-route.mjs";
import { openObligation } from "./obligations.mjs";

// The spend cap: CD-052, the owner's decision (W2-3, 19 Dec 2026). The plan named
// $20; the owner set $40 a month after seeing December's run rate (about
// $27 for a full month). Reaching it stops runs with budget_exhausted and
// asks the owner. One number, here only; nothing overrides it at run time.
export const SPEND_CAP_USD = 40;
// Its scope: all of karant.ai's paid model calls together, per calendar
// month in UTC (SPEND_PERIOD). One account pays for every call, and a
// subagent's call does not know its organisation, so a per-organisation cap
// could be passed by calls that name none.
export const SPEND_CAP_SCOPE = "every paid model call of karant.ai, per calendar month (UTC)";

// The most one call may write (lib/model-route.mjs MAX_OUTPUT_TOKENS); a
// call that names no limit reserves for this many output tokens.
export const RESERVED_OUTPUT_TOKENS = MAX_OUTPUT_TOKENS;

// The obligation the cap opens: the owner decides what happens next.
export const SPEND_CAP_CLAIMANT = "platform:spend-cap";
export const spendCapKey = (period) => `spend-cap:${period}`;

const usd = (tokens, perMillion) => ((Number(tokens) || 0) * (Number(perMillion) || 0)) / 1e6;
const finite = (value) => typeof value === "number" && Number.isFinite(value);
const money = (value) => `$${(Number(value) || 0).toFixed(2)}`;

// The period a moment falls in: its calendar month in UTC, "YYYY-MM".
export function spendPeriodOf(at = new Date()) {
  return new Date(at).toISOString().slice(0, 7);
}

// The first moment of the next period: when a period's obligation expires.
export function periodEnd(period) {
  const [year, month] = period.split("-").map(Number);
  return new Date(Date.UTC(year, month, 1)).toISOString();
}

// Roughly four characters per token: enough to reserve for the prompt.
export function estimateInputTokens(prompt) {
  try {
    return Math.ceil(JSON.stringify(prompt ?? "").length / 4);
  } catch {
    return 0;
  }
}

// What a call reserves: its prompt at the input price and every token it may
// write at the output price. prices: US dollars per million tokens
// ({ input, output, cacheRead }, lib/model-prices.mjs perMillion), the
// model's current price; there is no estimate without one.
export function estimateCall(prices, params = {}) {
  if (!prices || !finite(prices.input) || !finite(prices.output)) throw new Error("a call's reservation needs its model's price (lib/model-prices.mjs)");
  const output = finite(params.maxOutputTokens) ? params.maxOutputTokens : RESERVED_OUTPUT_TOKENS;
  return { estimateUsd: usd(estimateInputTokens(params.prompt), prices.input) + usd(output, prices.output), basis: "price_table" };
}

// What a call cost and how it is charged against the cap, from what the AI
// SDK returned ({ usage, providerMetadata }), or null for a call with no
// response. actualUsd: the provider's reported cost, else null (unknown).
// chargedUsd: actualUsd when known; else its tokens at its price (prices, as
// for estimateCall); else the whole reservation. basis: reported | tokens |
// reservation.
export function chargeOf(prices, result, estimateUsd) {
  const meta = result?.providerMetadata ?? {};
  const reported = [meta.openrouter?.usage?.cost, meta.gateway?.cost, meta.gateway?.marketCost].map((value) => (typeof value === "string" && value.trim() !== "" ? Number(value) : value)).find(finite);
  if (finite(reported) && reported >= 0) return { actualUsd: reported, chargedUsd: reported, basis: "reported" };
  const usage = result?.usage ?? {};
  const input = [usage.inputTokens?.total, usage.inputTokens].find(finite);
  const output = [usage.outputTokens?.total, usage.outputTokens].find(finite);
  const cached = [usage.inputTokens?.cacheRead].find(finite) ?? 0;
  if (prices && finite(input) && finite(output)) {
    const hit = Math.min(cached, input);
    return { actualUsd: null, chargedUsd: usd(input - hit, prices.input) + usd(hit, prices.cacheRead ?? prices.input) + usd(output, prices.output), basis: "tokens" };
  }
  return { actualUsd: null, chargedUsd: Number(estimateUsd) || 0, basis: "reservation" };
}

// A call the cap refused. stopReason: the run's stop reason (lib/vocabulary.mjs).
export class SpendCapReached extends Error {
  constructor(message, standing = null) {
    super(message);
    this.name = "SpendCapReached";
    this.stopReason = "budget_exhausted";
    this.standing = standing;
  }
}

// A call that could not get a reservation for any other reason (no
// database, the ledger failed). It is not sent either.
export class SpendReservationRefused extends Error {
  constructor(message) {
    super(message);
    this.name = "SpendReservationRefused";
  }
}

// What the person reads when the cap stops a call or a run.
export function capReachedText(standing, amount = 0) {
  const spent = Number(standing?.opening_usd ?? 0) + Number(standing?.charged_usd ?? 0);
  const held = Number(standing?.held_usd ?? 0);
  const what = amount > 0 ? `this model call (which could cost up to ${money(amount)}) was not sent` : "this run was not started";
  return `karant.ai's spend cap is reached: its paid model calls may cost at most ${money(SPEND_CAP_USD)} in ${standing?.period ?? "this month"} (UTC). ${money(spent)} is spent and ${money(held)} is held by calls still running, so ${what}. The work stops here with the stop reason "budget exhausted", and the owner is asked to decide; nothing retries it.`;
}

// Whether the period's spend leaves no room: what is spent and held reaches the cap.
export function capReached(standing) {
  if (!standing) return false;
  return Number(standing.opening_usd ?? 0) + Number(standing.charged_usd ?? 0) + Number(standing.held_usd ?? 0) >= SPEND_CAP_USD;
}

// Asks the owner: an obligation of kind decision, discharged by a person,
// on the internal organisation, once per period. It is listed on the
// owner's Waiting on you page (lib/web-waiting.mjs, kind spend_cap) and
// expires when the period ends.
export async function askOwnerAtCap(store, standing, { log = console.error } = {}) {
  try {
    const org = await store.internalOrganization();
    if (!org) {
      log("[spend] the spend cap is reached, and there is no internal organisation to ask the owner in");
      return null;
    }
    return await openObligation(store, {
      key: spendCapKey(standing.period),
      orgId: org.id,
      kind: "decision",
      subject: { type: "spend_cap", period: standing.period, capUsd: SPEND_CAP_USD, spentUsd: Number(standing.opening_usd ?? 0) + Number(standing.charged_usd ?? 0), heldUsd: Number(standing.held_usd ?? 0) },
      claimant: SPEND_CAP_CLAIMANT,
      dischargerKind: "person",
      dueAt: periodEnd(standing.period),
    });
  } catch (error) {
    log(`[spend] the owner could not be asked about the spend cap: ${error instanceof Error ? error.message : error}`);
    return null;
  }
}

// The ledger on the platform's database (spend_reservations, migration 042).
//   reserve({ model, estimateUsd, basis, callKind, orgKey, projectKey, runId })
//     -> { ok: true, reservationId } | { ok: false, capReached, reason, standing }
//   settle(reservationId, { actualUsd, chargedUsd, basis, detail })
//   release(reservationId, detail)
//   standing() -> the period's figures
//   price(modelId) -> the model's current price per million tokens on the
//     route's vendor ({ input, output, cacheRead }), or throws
//     ModelPriceMissing (lib/model-prices.mjs)
// store(): the platform store; databaseConfigured(): whether there is one;
// route(): the vendor this process's calls go through (KARANT_MODEL_ROUTE).
export function spendLedger({ store, databaseConfigured, now = () => new Date(), route = () => routeFromEnv(), log = console.error }) {
  return Object.freeze({
    async price(modelId) {
      if (!databaseConfigured()) throw new SpendReservationRefused("karant.ai keeps its model prices and its spend cap in the platform's database, which is not connected here (DATABASE_URL), so no paid model call is sent.");
      return perMillion(await currentPrice(await store(), priceKeyOf(modelId, { route: route() })));
    },
    async reserve({ model = "", estimateUsd, basis, callKind = "model_call", orgKey = "", projectKey = "", runId = null }) {
      if (!databaseConfigured()) return { ok: false, capReached: false, reason: "karant.ai keeps its spend cap in the platform's database, which is not connected here (DATABASE_URL), so no paid model call is sent." };
      if (!finite(estimateUsd) || estimateUsd < 0) return { ok: false, capReached: false, reason: `a model call needs a reservation of a known amount; ${String(estimateUsd)} is not one.` };
      const db = await store();
      const period = spendPeriodOf(now());
      const held = await db.reserveSpend({ period, capUsd: SPEND_CAP_USD, model, estimateUsd, basis, callKind, orgKey, projectKey, runId });
      if (held) return { ok: true, reservationId: held.id, period };
      const standing = await db.spendStanding(period);
      await askOwnerAtCap(db, standing, { log });
      return { ok: false, capReached: true, reason: capReachedText(standing, estimateUsd), standing };
    },
    async settle(reservationId, { actualUsd = null, chargedUsd, basis, detail = "" }) {
      const db = await store();
      return db.closeSpendReservation({ reservationId, kind: "settle", actualUsd: finite(actualUsd) ? actualUsd : null, chargedUsd: Math.max(0, Number(chargedUsd) || 0), chargeBasis: basis, detail });
    },
    async release(reservationId, detail = "") {
      const db = await store();
      return db.closeSpendReservation({ reservationId, kind: "release", actualUsd: null, chargedUsd: 0, chargeBasis: "released", detail });
    },
    async standing() {
      if (!databaseConfigured()) return null;
      return (await store()).spendStanding(spendPeriodOf(now()));
    },
  });
}

// Whether the cap leaves room to start a run of the step runner or the
// designer (lib/step-runs.mjs, lib/design-runs.mjs). Those runs are Claude
// Code routines whose model calls karant.ai does not send or price, so they
// reserve nothing; but once the cap is reached no new run starts. Without a
// database the run is refused, as a model call is. Returns { ok } or
// { ok: false, reason, standing }.
export async function roomToStart(store, { now = () => new Date(), log = console.error } = {}) {
  if (!store) return { ok: false, reason: "karant.ai keeps its spend cap in the platform's database, which is not connected here, so no run is started." };
  const standing = await store.spendStanding(spendPeriodOf(now()));
  if (!capReached(standing)) return { ok: true, standing };
  await askOwnerAtCap(store, standing, { log });
  return { ok: false, reason: capReachedText(standing), standing };
}

const RESERVED = Symbol.for("karant.spendReserved");

// The middleware that keeps the cap for one model: price, reserve, send,
// then settle with what it cost, or release when the call failed before the
// provider answered. No call is sent without its model's price and a
// reservation id; a model with no price fails with ModelPriceMissing, whose
// message says how to add one.
//   scope(): { organization, projectKey } of the call (lib/model-usage.mjs callScope)
export function reservationMiddleware({ modelId, ledger, scope = () => ({}), log = console.error }) {
  async function reserveFor(params) {
    let prices;
    try {
      prices = await ledger.price(modelId);
    } catch (error) {
      if (error instanceof ModelPriceMissing || error instanceof SpendReservationRefused) throw error;
      throw new SpendReservationRefused(`The model's price could not be read, so the model call was not sent: ${error instanceof Error ? error.message : error}`);
    }
    const { estimateUsd, basis } = estimateCall(prices, params);
    let where = {};
    try {
      where = scope() ?? {};
    } catch {
      where = {};
    }
    let held;
    try {
      held = await ledger.reserve({ model: modelId, estimateUsd, basis, orgKey: where.organization ?? "", projectKey: where.projectKey ?? "" });
    } catch (error) {
      throw new SpendReservationRefused(`No spend reservation could be made, so the model call was not sent: ${error instanceof Error ? error.message : error}`);
    }
    if (!held?.ok || !held.reservationId) {
      if (held?.capReached) throw new SpendCapReached(held.reason, held.standing ?? null);
      throw new SpendReservationRefused(held?.reason ?? "No spend reservation was made, so the model call was not sent.");
    }
    return { id: held.reservationId, estimateUsd, prices };
  }
  const close = async (what) => {
    try {
      await what();
    } catch (error) {
      log(`[spend] ${modelId}: a reservation could not be closed (it stays held): ${error instanceof Error ? error.message : error}`);
    }
  };
  const settle = (held, result, detail = "") => close(() => ledger.settle(held.id, { ...chargeOf(held.prices, result, held.estimateUsd), detail }));
  const release = (held, detail) => close(() => ledger.release(held.id, detail));
  return Object.freeze({
    specificationVersion: "v4",
    wrapGenerate: async ({ doGenerate, params }) => {
      const held = await reserveFor(params);
      let result;
      try {
        result = await doGenerate();
      } catch (error) {
        await release(held, "failed");
        throw error;
      }
      await settle(held, result);
      return result;
    },
    wrapStream: async ({ doStream, params }) => {
      const held = await reserveFor(params);
      let streamed;
      try {
        streamed = await doStream();
      } catch (error) {
        await release(held, "failed");
        throw error;
      }
      let finish = null;
      let closed = false;
      const done = async (detail) => {
        if (closed) return;
        closed = true;
        await settle(held, finish, detail);
      };
      const stream = streamed.stream.pipeThrough(
        new TransformStream({
          transform(part, controller) {
            if (part?.type === "finish") finish = { usage: part.usage, providerMetadata: part.providerMetadata };
            controller.enqueue(part);
          },
          async flush() {
            await done(finish ? "" : "ended without a finish");
          },
          async cancel() {
            await done("cancelled");
          },
        }),
      );
      return { ...streamed, stream };
    },
  });
}

// A language model whose every call holds a reservation first. A model
// already wrapped is returned as it is.
export function reservedModel(model, { modelId, ledger, scope, log }) {
  if (!model || typeof model !== "object" || model[RESERVED]) return model;
  const wrapped = wrapLanguageModel({ model, middleware: reservationMiddleware({ modelId: modelId ?? model.modelId ?? "", ledger, scope, log }) });
  Object.defineProperty(wrapped, RESERVED, { value: true });
  return wrapped;
}

export const isReserved = (model) => Boolean(model && model[RESERVED]);

// The AI SDK's default provider with every language model reserved: the
// one place every string model id is resolved (lib/harness-runtime.ts).
// resolve(id): a model id the base provider does not serve (the model test's).
export function reservingProvider(base, { ledger, scope, resolve = null, log } = {}) {
  if (!base) throw new Error("reservingProvider needs a provider");
  if (base[RESERVED]) return base;
  return new Proxy(base, {
    get(target, prop, receiver) {
      if (prop === RESERVED) return true;
      if (prop === "languageModel") {
        return (id) => reservedModel((resolve && resolve(id)) || target.languageModel(id), { modelId: id, ledger, scope, log });
      }
      return Reflect.get(target, prop, receiver);
    },
    // AI Gateway's provider is also a function: gateway(id) is a model too.
    apply(target, thisArg, args) {
      return reservedModel(Reflect.apply(target, thisArg, args), { modelId: args[0], ledger, scope, log });
    },
  });
}
