// Practical magic gated by school and known spells. Consumes mana.

import { getSpell } from "./spells.js";
import { spendMana } from "./magic.js";

const APPLICATIONS = {
  "green-touch": { domain: "agriculture", effect: "Tended growth improves a small plot." },
  "courier-wind": { domain: "travel", effect: "A favoring wind shortens the next road." },
  "sigil-mark": { domain: "crafting", effect: "A sigil steadies a crafted piece." },
  "pocket": { domain: "daily", effect: "A small pocket holds one extra bundle." },
  "calm-focus": { domain: "business", effect: "Focus steadies a negotiation." }
};

export function applyPracticalMagic(player, spellId) {
  const spell = getSpell(spellId);
  if (!spell || !spell.practical) return { ok: false, message: "That spell has no practical application." };
  if (!player.magicState.knownSpells.includes(spellId)) return { ok: false, message: "Spell not known." };
  const paid = spendMana(player.magicState, Math.max(1, Math.ceil(spell.manaCost / 2)));
  if (!paid.ok) return paid;
  const app = APPLICATIONS[spellId] || { domain: "daily", effect: spell.name + " is put to ordinary use." };
  return { ok: true, message: app.effect + " Mana left: " + player.magicState.mana + ".", domain: app.domain };
}
