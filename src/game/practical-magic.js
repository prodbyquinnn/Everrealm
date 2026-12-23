import { getSpell } from "./spells.js";
import { spendMana } from "./magic.js";
import { effectiveCost, resolveSchoolEffect } from "./spell-effects.js";

export function applyPracticalMagic(player, spellId) {
  const spell = getSpell(spellId);
  if (!spell || !spell.practical) return { ok: false, message: "That spell is not used for practical work." };
  if (!player.magicState?.knownSpells?.includes(spell.id)) return { ok: false, message: "Spell not known." };
  const cost = Math.max(1, Math.ceil(effectiveCost(spell, player.magicState) / 2));
  const paid = spendMana(player.magicState, cost);
  if (!paid.ok) return paid;
  const effect = resolveSchoolEffect(spell, player, { name: "task" });
  const gain = effect.kind === "amplify" ? 3 : effect.kind === "command" ? 2 : 1;
  player.skills.craft = (player.skills.craft || 0) + gain;
  if (effect.heal) player.health = Math.min(100, player.health + Math.ceil(effect.heal / 4));
  return { ok: true, effect, cost, message: "Practical " + spell.name + " improved the work (" + effect.kind + "). Cost " + cost + "." };
}
