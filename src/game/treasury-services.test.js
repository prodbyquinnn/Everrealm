import test from "node:test";
import assert from "node:assert/strict";
import {
  createTreasuryServicesState,
  collectTaxes,
  spendOnPublicServices,
  applyMonthlyTreasuryServices,
  assertMoneyConserved,
  TAX_RATE,
  SERVICE_SPEND_AMOUNT
} from "./treasury-services.js";
import { createLivingLedger } from "./living-ledger.js";

test("treasury services state initializes for all kingdoms", () => {
  const state = createTreasuryServicesState();
  assert.equal(state.version, 1);
  assert.equal(state.totalCollected, 0);
  assert.ok(Object.keys(state.byKingdom).length >= 12);
});

test("collectTaxes transfers existing actor cash to treasury without minting", () => {
  const ledger = createLivingLedger(42);
  const market = structuredClone(ledger.kingdoms.vaeldorn);
  const actorCashBefore = market.npcMarket.actors.reduce((s, a) => s + a.cash, 0);
  const treasuryBefore = market.treasury.balance;

  const result = collectTaxes(market);
  assert.ok(result.collected > 0);
  assert.ok(result.collected <= actorCashBefore * TAX_RATE + 1);

  const actorCashAfter = result.market.npcMarket.actors.reduce((s, a) => s + a.cash, 0);
  const treasuryAfter = result.market.treasury.balance;
  assert.equal(actorCashAfter + (treasuryAfter - treasuryBefore), actorCashBefore);
  assert.equal(treasuryAfter, treasuryBefore + result.collected);
});

test("spendOnPublicServices only spends existing treasury funds and reduces stress", () => {
  const ledger = createLivingLedger(7);
  const market = structuredClone(ledger.kingdoms.dravak);
  market.treasury.balance = 200;
  market.treasury.stress = 20;
  const before = market.treasury.balance;

  const result = spendOnPublicServices(market);
  assert.equal(result.spent, SERVICE_SPEND_AMOUNT);
  assert.equal(result.market.treasury.balance, before - SERVICE_SPEND_AMOUNT);
  assert.equal(result.market.treasury.stress, 17);
  assert.ok(result.market.routes.risk <= market.routes.risk);
});

test("spendOnPublicServices does nothing when treasury is too low", () => {
  const ledger = createLivingLedger(1);
  const market = structuredClone(ledger.kingdoms.noxhaven);
  market.treasury.balance = 10;
  market.treasury.stress = 50;
  const result = spendOnPublicServices(market);
  assert.equal(result.spent, 0);
  assert.equal(result.market.treasury.balance, 10);
  assert.equal(result.market.treasury.stress, 50);
});

test("applyMonthlyTreasuryServices conserves money across the full ledger", () => {
  const ledger = createLivingLedger(99);
  // Seed some operating receipts so tax has a source
  for (const market of Object.values(ledger.kingdoms)) {
    if (market.businessMarket) market.businessMarket.operatingReceipts = 5000;
  }
  const before = structuredClone(ledger);
  const result = applyMonthlyTreasuryServices(ledger);
  assert.ok(result.collected >= 0);
  assert.ok(result.spent >= 0);
  assert.equal(result.ledger.treasuryServices.version, 1);
  assert.equal(result.ledger.treasuryServices.lastMonth, ledger.monthsSimulated);
  assertMoneyConserved(before, result.ledger);
});

test("high stress kingdom spends on services while low stress may not", () => {
  const ledger = createLivingLedger(5);
  ledger.kingdoms.vaeldorn.treasury.stress = 40;
  ledger.kingdoms.vaeldorn.treasury.balance = 500;
  ledger.kingdoms.dravak.treasury.stress = 2;
  ledger.kingdoms.dravak.treasury.balance = 500;

  const result = applyMonthlyTreasuryServices(ledger);
  const vaelEvent = result.events.find(e => e.kingdomId === "vaeldorn");
  const dravEvent = result.events.find(e => e.kingdomId === "dravak");
  // Vaeldorn should spend if stress high; Dravak may not
  assert.ok(vaelEvent);
  if (dravEvent) assert.ok(dravEvent.spent === 0 || dravEvent.stressRelief === 0);
});
