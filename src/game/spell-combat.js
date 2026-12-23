import { getSpell } from "./spells.js";
import { spendMana } from "./magic.js";
import { effectiveCost, resolveSchoolEffect } from "./spell-effects.js";

export function resolveSpellStrike(attacker, defender, spellId) {
  const spell = getSpell(spellId);
  if (!spell) return { ok: false, message: "Unknown spell." };
  if (!attacker.magicState?.knownSpells?.includes(spell.id)) return { ok: false, message: "Spell not known." };
  const cost = effectiveCost(spell, attacker.magicState);
  const paid = spendMana(attacker.magicState, cost);
  if (!paid.ok) return paid;
  const effect = resolveSchoolEffect(spell, attacker, defender);
  const ward = defender.ward || 0;
  const damage = Math.max(0, effect.damage - ward);
  defender.health = Math.max(0, (defender.health || 0) - damage);
  if (effect.burn) defender.burn = (defender.burn || 0) + effect.burn;
  if (effect.drain) attacker.magicState.mana = Math.min(attacker.magicState.manaCapacity, attacker.magicState.mana + Math.min(effect.drain, 8));
  if (effect.selfDamage) attacker.health = Math.max(0, (attacker.health || 100) - effect.selfDamage);
  if (effect.ward) attacker.ward = (attacker.ward || 0) + effect.ward;
  if (effect.heal) attacker.health = Math.min(100, (attacker.health || 100) + effect.heal);
  return { ok: true, effect, cost, message: effect.message + " Cost " + cost + "." };
}
