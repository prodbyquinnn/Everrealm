// 7 release spells per school. Distinct identity per school. Not trivial to master.

import { MAGIC_SCHOOLS, MAGIC_RANKS, rankIndex } from "./magic.js";

const SCHOOL_SPELLS = {
  flame: [["ember-spark", "Ember Spark", 4, "F"], ["hearth-bind", "Hearth Bind", 8, "E"], ["cinder-lash", "Cinder Lash", 14, "D"], ["forge-breath", "Forge Breath", 22, "C"], ["wildfire-ring", "Wildfire Ring", 36, "B"], ["solar-brand", "Solar Brand", 55, "A"], ["phoenix-mantle", "Phoenix Mantle", 90, "S"]],
  water: [["dew-call", "Dew Call", 3, "F"], ["current-step", "Current Step", 7, "E"], ["tide-push", "Tide Push", 13, "D"], ["mist-veil", "Mist Veil", 20, "C"], ["pressure-well", "Pressure Well", 34, "B"], ["river-mend", "River Mend", 52, "A"], ["storm-cistern", "Storm Cistern", 88, "S"]],
  earth: [["pebble-ward", "Pebble Ward", 4, "F"], ["root-hold", "Root Hold", 9, "E"], ["stone-skin", "Stone Skin", 16, "D"], ["quarry-hand", "Quarry Hand", 24, "C"], ["rampart", "Rampart", 38, "B"], ["fault-line", "Fault Line", 58, "A"], ["mountain-oath", "Mountain Oath", 92, "S"]],
  wind: [["gust", "Gust", 3, "F"], ["feather-fall", "Feather Fall", 7, "E"], ["gale-cut", "Gale Cut", 13, "D"], ["courier-wind", "Courier Wind", 20, "C"], ["storm-stride", "Storm Stride", 34, "B"], ["eye-of-calm", "Eye of Calm", 52, "A"], ["sky-road", "Sky Road", 86, "S"]],
  light: [["candle-glow", "Candle Glow", 3, "F"], ["true-glance", "True Glance", 8, "E"], ["ward-lamp", "Ward Lamp", 14, "D"], ["dawn-seal", "Dawn Seal", 22, "C"], ["radiant-aegis", "Radiant Aegis", 36, "B"], ["sun-mercy", "Sun Mercy", 54, "A"], ["halo-archive", "Halo Archive", 90, "S"]],
  shadow: [["dim-step", "Dim Step", 4, "F"], ["quiet-hand", "Quiet Hand", 8, "E"], ["shade-cut", "Shade Cut", 15, "D"], ["false-trail", "False Trail", 23, "C"], ["umbral-drain", "Umbral Drain", 37, "B"], ["night-ledger", "Night Ledger", 56, "A"], ["eclipse-veil", "Eclipse Veil", 94, "S"]],
  life: [["green-touch", "Green Touch", 4, "F"], ["pulse-mend", "Pulse Mend", 9, "E"], ["growth-spur", "Growth Spur", 15, "D"], ["kin-bond", "Kin Bond", 24, "C"], ["vital-surge", "Vital Surge", 38, "B"], ["blood-garden", "Blood Garden", 58, "A"], ["world-breath", "World Breath", 96, "S"]],
  arcane: [["sigil-mark", "Sigil Mark", 5, "F"], ["pattern-read", "Pattern Read", 10, "E"], ["lattice", "Lattice", 16, "D"], ["amplify", "Amplify", 26, "C"], ["counter-form", "Counter Form", 40, "B"], ["grand-schema", "Grand Schema", 60, "A"], ["axiom", "Axiom", 100, "S"]],
  space: [["pocket", "Pocket", 6, "F"], ["mark-point", "Mark Point", 11, "E"], ["short-fold", "Short Fold", 18, "D"], ["anchor", "Anchor", 28, "C"], ["vault", "Vault", 42, "B"], ["horizon-step", "Horizon Step", 64, "A"], ["atlas-gate", "Atlas Gate", 110, "S"]],
  time: [["pause-breath", "Pause Breath", 6, "F"], ["haste-thread", "Haste Thread", 12, "E"], ["delay-wound", "Delay Wound", 20, "D"], ["second-sight", "Second Sight", 30, "C"], ["tempo-lock", "Tempo Lock", 46, "B"], ["year-echo", "Year Echo", 70, "A"], ["still-century", "Still Century", 120, "S"]],
  mind: [["calm-focus", "Calm Focus", 4, "F"], ["share-thought", "Share Thought", 9, "E"], ["keen-edge", "Keen Edge", 15, "D"], ["command-word", "Command Word", 25, "C"], ["empathic-net", "Empathic Net", 40, "B"], ["sovereign-will", "Sovereign Will", 62, "A"], ["mind-crown", "Mind Crown", 105, "S"]],
  void: [["nick", "Nick", 7, "F"], ["unmake-spark", "Unmake Spark", 14, "E"], ["hollow", "Hollow", 22, "D"], ["silence-field", "Silence Field", 34, "C"], ["unravel", "Unravel", 50, "B"], ["null-crown", "Null Crown", 78, "A"], ["absence", "Absence", 140, "S"]]
};

export const SPELL_CATALOG = Object.entries(SCHOOL_SPELLS).flatMap(([school, rows]) =>
  rows.map(([id, name, manaCost, minRank], index) => ({
    id, name, school, manaCost, minRank, tier: index + 1,
    mastery: 0, practical: index < 3, combat: true
  }))
);

export function spellsForSchool(school) {
  return SPELL_CATALOG.filter(s => s.school === school);
}

export function getSpell(id) {
  return SPELL_CATALOG.find(s => s.id === id) || null;
}

export function canLearn(magic, spell) {
  if (!spell) return { ok: false, message: "Unknown spell." };
  if (magic.knownSpells.includes(spell.id)) return { ok: false, message: "Already known." };
  if (rankIndex(magic.rank) < rankIndex(spell.minRank)) return { ok: false, message: "Rank too low for " + spell.name + "." };
  const knownInSchool = magic.knownSpells.map(getSpell).filter(s => s && s.school === spell.school).length;
  if (knownInSchool < spell.tier - 1) return { ok: false, message: "Learn the prior " + spell.school + " spells first." };
  return { ok: true };
}

export function learnSpell(magic, spellId) {
  const spell = getSpell(spellId);
  const gate = canLearn(magic, spell);
  if (!gate.ok) return gate;
  magic.knownSpells.push(spell.id);
  return { ok: true, message: "Learned " + spell.name + "." };
}

export function validateCatalog() {
  if (MAGIC_SCHOOLS.length !== 12) throw new Error("school count");
  for (const school of MAGIC_SCHOOLS) {
    const n = spellsForSchool(school.id).length;
    if (n < 6 || n > 11) throw new Error(school.id + " spell count " + n);
  }
  if (SPELL_CATALOG.length !== 84) throw new Error("catalog size");
  return true;
}
