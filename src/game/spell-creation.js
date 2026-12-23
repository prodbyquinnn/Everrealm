// SS-rank spell creation requires rank, research, and materials. Not trivial.

import { rankIndex } from "./magic.js";

export function createSpell(magic, draft) {
  if (rankIndex(magic.rank) < rankIndex("S")) return { ok: false, message: "Spell creation requires at least S rank." };
  if (!draft?.name || !draft?.school) return { ok: false, message: "A created spell needs a name and school." };
  const research = (magic.research?.projects || []).find(p => p.school === draft.school && p.complete);
  if (!research) return { ok: false, message: "Complete " + draft.school + " research first." };
  if ((research.consumed["school-essence"] || 0) < 1) return { ok: false, message: "School essence was not invested." };
  const id = "custom-" + draft.school + "-" + draft.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  if (magic.knownSpells.includes(id)) return { ok: false, message: "You already created that spell." };
  const spell = { id, name: draft.name, school: draft.school, manaCost: 80, minRank: "S", custom: true, tier: 8 };
  magic.knownSpells.push(id);
  magic.customSpells = magic.customSpells || [];
  magic.customSpells.push(spell);
  return { ok: true, message: "Created " + spell.name + ".", spell };
}
