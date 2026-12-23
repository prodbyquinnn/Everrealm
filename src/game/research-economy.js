// Research materials on the Living Ledger. Uses existing price formula. No duplicated balances.

export const RESEARCH_GOODS = [
  { id: "focus-ink", name: "Focus Ink", category: "mana-goods", basePrice: 18 },
  { id: "school-essence", name: "School Essence", category: "mana-goods", basePrice: 45 }
];

export function marketPrice(basePrice, demand, supply) {
  const ratio = demand / Math.max(supply, 0.01);
  const raw = basePrice * Math.pow(ratio, 0.6);
  const clamped = Math.max(basePrice * 0.25, Math.min(basePrice * 4, raw));
  return Math.max(1, Math.round(clamped));
}

export function buyResearchMaterial(player, market, goodId, quantity) {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) return { ok: false, message: "Buy between 1 and 20." };
  const row = market.goods?.[goodId];
  if (!row) return { ok: false, message: "That good is not on this market." };
  const price = marketPrice(row.basePrice || row.price, row.demand, row.supply);
  const cost = price * quantity;
  if (player.money < cost) return { ok: false, message: "Not enough coin." };
  player.money -= cost;
  player.magicState.research = player.magicState.research || { materials: {}, projects: [] };
  player.magicState.research.materials[goodId] = (player.magicState.research.materials[goodId] || 0) + quantity;
  row.supply = Math.max(0.1, row.supply - quantity);
  row.demand += quantity * 0.2;
  return { ok: true, message: "Bought " + quantity + " " + goodId + " for " + cost + ".", cost };
}
