// Spell combat resolution. Engine remains authoritative. No free rewards.

import { getSpell } from "./spells.js";
import { spendMana } from "./magic.js";

export function resolveSpellStrike(attacker, defender, spellId) {
  const spell = getSpell(spellId) || (attacker.magicState.customSpells || []).find(s => s.id === spellId);
  if (!spell) return { ok: false, message: "Unknown spell." };
  if (!attacker.magicState.knownSpells.includes(spell.id)) return { ok: false, message: "Spell not known." };
  const paid = spendMana(attacker.magicState, spell.manaCost);
  if (!paid.ok) return paid;
  const control = attacker.magicState.control || 0;
  const power = Math.max(1, Math.round(spell.manaCost * (0.4 + control / 200)));
  defender.health = Math.max(0, (defender.health ?? 100) - power);
  return { ok: true, message: attacker.name + " casts " + spell.name + " for " + power + " harm. Mana left: " + attacker.magicState.mana + ".", power, defenderHealth: defender.health };
}
