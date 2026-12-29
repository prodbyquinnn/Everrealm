// Phase 47: Taxes, public spending and treasury services.
// Bounded tax collection from existing NPC actor cash and business market pools.
// Public spending reduces treasury stress and improves regional conditions using existing funds only.
// No money creation. No unapproved political canon or new titles.

import { KINGDOMS } from "./world/kingdoms.js";

export const TAX_RATE = 0.015; // 1.5% of eligible liquid funds
export const TAX_CAP_PER_KINGDOM = 1200;
export const SERVICE_SPEND_AMOUNT = 40;
export const SERVICE_STRESS_RELIEF = 3;
export const SERVICE_RISK_RELIEF = 2;
export const MIN_TREASURY_FOR_SERVICE = 80;

export function createTreasuryServicesState() {
  return {
    version: 1,
    lastMonth: 0,
    totalCollected: 0,
    totalSpent: 0,
    byKingdom: Object.fromEntries(KINGDOMS.map(k => [k.id, {
      collected: 0,
      spent: 0,
      services: 0,
      lastTax: 0,
      lastSpend: 0
    }]))
  };
}

export function ensureTreasuryServices(worldOrLedger) {
  const target = worldOrLedger.treasuryServices ? worldOrLedger : (worldOrLedger.livingLedger || worldOrLedger);
  if (!target.treasuryServices || target.treasuryServices.version !== 1) {
    target.treasuryServices = createTreasuryServicesState();
  }
  return target.treasuryServices;
}

/**
 * Collect bounded tax from NPC market actors and business market pools.
 * Transfers existing funds into the kingdom treasury. Never creates money.
 */
export function collectTaxes(market) {
  if (!market || !market.treasury || !market.npcMarket) return { collected: 0, market };
  const next = structuredClone(market);
  let collected = 0;

  // Tax actor liquid cash
  if (Array.isArray(next.npcMarket.actors)) {
    for (const actor of next.npcMarket.actors) {
      if (!Number.isFinite(actor.cash) || actor.cash <= 0) continue;
      const take = Math.min(Math.floor(actor.cash * TAX_RATE), Math.max(0, TAX_CAP_PER_KINGDOM - collected));
      if (take > 0) {
        actor.cash -= take;
        collected += take;
      }
    }
  }

  // Tax a portion of business market operating receipts if present (transfer from pool)
  const biz = next.businessMarket;
  if (biz && Number.isFinite(biz.operatingReceipts) && biz.operatingReceipts > 0) {
    const take = Math.min(Math.floor(biz.operatingReceipts * TAX_RATE), Math.max(0, TAX_CAP_PER_KINGDOM - collected));
    if (take > 0) {
      biz.operatingReceipts -= take;
      collected += take;
    }
  }

  if (collected > 0) {
    next.treasury.balance += collected;
  }

  return { collected, market: next };
}

/**
 * Spend existing treasury funds on public services.
 * Reduces stress and route risk. Never spends more than available.
 */
export function spendOnPublicServices(market) {
  if (!market || !market.treasury) return { spent: 0, stressRelief: 0, market };
  const next = structuredClone(market);
  let spent = 0;
  let stressRelief = 0;

  if (next.treasury.balance >= MIN_TREASURY_FOR_SERVICE && next.treasury.stress > 5) {
    const canSpend = Math.min(SERVICE_SPEND_AMOUNT, next.treasury.balance);
    if (canSpend > 0) {
      next.treasury.balance -= canSpend;
      spent = canSpend;
      stressRelief = SERVICE_STRESS_RELIEF;
      next.treasury.stress = Math.max(0, next.treasury.stress - stressRelief);
      if (next.routes) {
        next.routes.risk = Math.max(0, (next.routes.risk || 0) - SERVICE_RISK_RELIEF);
      }
      // Record the expenditure as local service activity so money is not destroyed.
      if (next.housingMarket) {
        next.housingMarket.localServiceActivity = (next.housingMarket.localServiceActivity || 0) + canSpend;
      }
    }
  }

  return { spent, stressRelief, market: next };
}

/**
 * Monthly treasury services pass for the entire living ledger.
 * Conserves total money across actors, business pools, and treasuries.
 */
export function applyMonthlyTreasuryServices(ledger) {
  if (!ledger || !ledger.kingdoms) return { ledger, collected: 0, spent: 0, events: [] };

  const next = structuredClone(ledger);
  ensureTreasuryServices(next);
  const services = next.treasuryServices;
  const month = next.monthsSimulated || 0;
  services.lastMonth = month;

  let totalCollected = 0;
  let totalSpent = 0;
  const events = [];

  for (const kingdom of KINGDOMS) {
    const market = next.kingdoms[kingdom.id];
    if (!market) continue;

    const beforeBalance = market.treasury.balance;
    const taxResult = collectTaxes(market);
    const afterTax = taxResult.market;
    const spendResult = spendOnPublicServices(afterTax);
    const finalMarket = spendResult.market;

    next.kingdoms[kingdom.id] = finalMarket;

    const collected = taxResult.collected;
    const spent = spendResult.spent;
    totalCollected += collected;
    totalSpent += spent;

    const record = services.byKingdom[kingdom.id];
    if (record) {
      record.collected += collected;
      record.spent += spent;
      record.lastTax = collected;
      record.lastSpend = spent;
      if (spent > 0) record.services += 1;
    }

    if (collected > 0 || spent > 0) {
      events.push({
        kingdomId: kingdom.id,
        collected,
        spent,
        stressRelief: spendResult.stressRelief,
        treasuryAfter: finalMarket.treasury.balance
      });
    }
  }

  services.totalCollected += totalCollected;
  services.totalSpent += totalSpent;

  return {
    ledger: next,
    collected: totalCollected,
    spent: totalSpent,
    events
  };
}

/**
 * Validate that a treasury services pass did not create money.
 * Compares sum of (actor cash + business operating receipts + treasury balances).
 */
export function assertMoneyConserved(beforeLedger, afterLedger) {
  const sum = (ledger) => {
    let total = 0;
    for (const market of Object.values(ledger.kingdoms || {})) {
      total += market.treasury?.balance || 0;
      if (Array.isArray(market.npcMarket?.actors)) {
        for (const actor of market.npcMarket.actors) total += actor.cash || 0;
      }
      total += market.businessMarket?.operatingReceipts || 0;
      total += market.housingMarket?.localServiceActivity || 0;
    }
    return total;
  };
  const before = sum(beforeLedger);
  const after = sum(afterLedger);
  if (Math.abs(before - after) > 0.01) {
    throw new Error(`Money not conserved: before=${before} after=${after}`);
  }
  return true;
}
