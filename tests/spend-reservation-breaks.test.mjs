// Checks found missing by a mutation check of lib/spend-reservation.mjs: each
// test fails when the named check is removed. No database: the store is a fake.
import assert from "node:assert/strict";
import test from "node:test";
import { chargeOf, roomToStart, spendLedger } from "../lib/spend-reservation.mjs";

const NOW = new Date("2026-12-19T12:00:00Z");
const DEEPSEEK_PRICE = { input: 0.098, output: 0.294, cacheRead: 0.00294 };

// A store that records what the ledger asks of it and holds every reservation.
function fakeStore() {
  const calls = { reserveSpend: [], closeSpendReservation: [] };
  const store = {
    reserveSpend: async (args) => (calls.reserveSpend.push(args), { id: "00000000-0000-0000-0000-000000000001" }),
    spendStanding: async (period) => ({ period, opening_usd: 0, opening_unpriced_calls: 0, held_usd: 0, charged_usd: 0 }),
    closeSpendReservation: async (args) => (calls.closeSpendReservation.push(args), true),
    internalOrganization: async () => null,
  };
  return { store, calls };
}
const ledgerOn = (store) => spendLedger({ store: async () => store, databaseConfigured: () => true, now: () => NOW, route: () => "openrouter", log: () => {} });

// Break: lib/spend-reservation.mjs reserve drops `|| estimateUsd < 0`.
test("a negative reservation is refused and never reaches the ledger", async () => {
  const { store, calls } = fakeStore();
  const held = await ledgerOn(store).reserve({ model: "m", estimateUsd: -5, basis: "price_table" });
  assert.equal(held.ok, false);
  assert.equal(held.capReached, false);
  assert.match(held.reason, /reservation of a known amount/);
  assert.equal(calls.reserveSpend.length, 0, "a negative hold would free room under the cap");
});

// Break: lib/spend-reservation.mjs settle drops `Math.max(0, ...)`.
test("a settlement never charges less than 0", async () => {
  const { store, calls } = fakeStore();
  await ledgerOn(store).settle("r1", { actualUsd: null, chargedUsd: -3, basis: "tokens" });
  assert.equal(calls.closeSpendReservation.length, 1);
  assert.equal(calls.closeSpendReservation[0].chargedUsd, 0, "a negative charge would give back spend under the cap");
});

// Break: lib/spend-reservation.mjs chargeOf drops `&& reported >= 0`.
test("a negative reported cost is not taken: the call is charged as unknown", () => {
  const charge = chargeOf(DEEPSEEK_PRICE, { providerMetadata: { openrouter: { usage: { cost: -1 } } }, usage: {} }, 0.5);
  assert.deepEqual(charge, { actualUsd: null, chargedUsd: 0.5, basis: "reservation" });
});

// Break: lib/spend-reservation.mjs roomToStart lets a run start without a store.
test("without the platform's database no run starts (fail closed)", async () => {
  const room = await roomToStart(null, { now: () => NOW, log: () => {} });
  assert.equal(room.ok, false);
  assert.match(room.reason, /not connected/);
});
