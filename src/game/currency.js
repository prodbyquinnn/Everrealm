// Phase 45: confidence, exchange, and credit on existing treasuries.

import { KINGDOMS } from "./world/kingdoms.js";

export const RATE_MIN = 0.8;
export const RATE_MAX = 1.2;
export const FEE = 0.02;
export const CREDIT_CAP = 100;

export function ensureCurrency(world) {
  if (!world.currency || world.currency.version !== 1) {
    world.currency = {
      version: 1,
      fineness: Object.fromEntries(KINGDOMS.map(kingdom => [kingdom.id, 100]))
    };
  }
  return world.currency;
}

export function boundConfidence(market) {
  market.treasury.confidence = Math.max(0, Math.min(100, market.treasury.confidence));
  return market.treasury.confidence;
}

export function rateFor(world, fromId, toId) {
  const currency = ensureCurrency(world);
  const from = currency.fineness[fromId] ?? 100;
  const to = currency.fineness[toId] ?? 100;
  return Math.max(RATE_MIN, Math.min(RATE_MAX, to / from));
}

export function exchange(world, ledger, fromIndex, toIndex, amount) {
  const markets = Object.values(ledger.kingdoms || {});
  const from = markets[fromIndex];
  const to = markets[toIndex];
  if (!from || !to || fromIndex === toIndex) return { ok: false, message: "Invalid exchange pair." };
  if (!Number.isInteger(amount) || amount < 1) return { ok: false, message: "Invalid amount." };
  if (from.treasury.balance < amount) return { ok: false, message: "Insufficient exchange liquidity." };
  const fromId = KINGDOMS[fromIndex].id;
  const toId = KINGDOMS[toIndex].id;
  const rate = rateFor(world, fromId, toId);
  const converted = Math.floor(amount * Math.min(rate, 1));
  const fee = Math.max(1, Math.floor(converted * FEE));
  const received = converted - fee;
  if (received < 1) return { ok: false, message: "Amount too small after fees." };
  from.treasury.balance -= amount;
  from.treasury.balance += amount - received;
  to.treasury.balance += received;
  return { ok: true, message: "Exchanged " + amount + " for " + received + ".", received, fee };
}

export function creditLimit(player) {
  const outstanding = (player.finance?.credits || []).filter(item => item.status !== "repaid").reduce((sum, item) => sum + item.remaining, 0);
  return Math.max(0, CREDIT_CAP - outstanding);
}

export function borrow(player, world, ledger, kingdomIndex, amount) {
  const markets = Object.values(ledger.kingdoms || {});
  const market = markets[kingdomIndex];
  if (!market) return { ok: false, message: "Unknown lender." };
  if (!Number.isInteger(amount) || amount < 1) return { ok: false, message: "Invalid amount." };
  const limit = creditLimit(player);
  if (amount > limit) return { ok: false, message: "Borrowing limit reached." };
  if (market.treasury.balance < amount) return { ok: false, message: "Lender has insufficient liquidity." };
  if ((player.finance.debt || 0) > CREDIT_CAP) return { ok: false, message: "Outstanding debt is too high." };
  market.treasury.balance -= amount;
  player.money += amount;
  player.finance.debt = (player.finance.debt || 0) + amount;
  player.finance.credits = player.finance.credits || [];
  player.finance.credits.push({
    id: "credit-" + KINGDOMS[kingdomIndex].id + "-" + player.finance.credits.length,
    lender: KINGDOMS[kingdomIndex].id,
    principal: amount,
    remaining: amount,
    status: "active"
  });
  return { ok: true, message: "Borrowed " + amount + " from " + KINGDOMS[kingdomIndex].id + "." };
}

export function repay(player, ledger, creditId, amount) {
  const credit = (player.finance.credits || []).find(item => item.id === creditId && item.status === "active");
  if (!credit) return { ok: false, message: "No active credit." };
  const payment = Math.min(amount, credit.remaining, player.money);
  if (payment < 1) return { ok: false, message: "Nothing to repay." };
  const index = KINGDOMS.findIndex(kingdom => kingdom.id === credit.lender);
  const market = Object.values(ledger.kingdoms || {})[index];
  if (!market) return { ok: false, message: "Lender missing." };
  player.money -= payment;
  player.finance.debt = Math.max(0, player.finance.debt - payment);
  credit.remaining -= payment;
  market.treasury.balance += payment;
  if (credit.remaining === 0) credit.status = "repaid";
  return { ok: true, message: "Repaid " + payment + "." };
}

export function markDefault(player, ledger, creditId) {
  const credit = (player.finance.credits || []).find(item => item.id === creditId && item.status === "active");
  if (!credit) return { ok: false, message: "No active credit." };
  credit.status = "defaulted";
  const index = KINGDOMS.findIndex(kingdom => kingdom.id === credit.lender);
  const market = Object.values(ledger.kingdoms || {})[index];
  if (market) market.treasury.stress = Math.min(100, market.treasury.stress + 5);
  return { ok: true, message: "Credit defaulted. Debt record kept." };
}
