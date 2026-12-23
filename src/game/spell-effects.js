// Distinct school effects. Efficiency reduces cost. Engine remains authoritative.

import { getSpell } from "./spells.js";

export const SCHOOL_IDENTITY = Object.freeze({
  flame: { kind: "burn", damageType: "heat", note: "ignition and sustained burn" },
  water: { kind: "pressure", damageType: "crush", note: "flow, pressure, healing mist" },
  earth: { kind: "fortify", damageType: "bludgeon", note: "weight and fortification" },
  wind: { kind: "displace", damageType: "cut", note: "speed, dispersal, travel aid" },
  light: { kind: "reveal", damageType: "radiant", note: "revelation and wards" },
  shadow: { kind: "drain", damageType: "drain", note: "concealment and drain" },
  life: { kind: "heal", damageType: "vital", note: "growth and recovery" },
  arcane: { kind: "amplify", damageType: "arcane", note: "structure and amplification" },
  space: { kind: "place", damageType: "force", note: "placement and storage" },
  time: { kind: "tempo", damageType: "delay", note: "tempo and delay" },
  mind: { kind: "command", damageType: "psychic", note: "focus and command" },
  void: { kind: "unravel", damageType: "void", note: "absence and risk" }
});

const ROLES = ["utility", "control", "strike", "defense", "major-utility", "major-strike", "apex"];

export const SPELL_PURPOSE = Object.freeze({
  utility: "starter practical or support use",
  control: "setup, restraint, or positioning",
  strike: "direct confrontation",
  defense: "ward, recovery, or mitigation",
  "major-utility": "strong non-combat application",
  "major-strike": "high-rank confrontation",
  apex: "school-defining high-rank spell"
});

export function spellPurpose(spell) {
  return SPELL_PURPOSE[spellRole(spell)] + " via " + (SCHOOL_IDENTITY[spell.school]?.kind || "unknown");
}

export function spellRole(spell) {
  return ROLES[Math.min(ROLES.length - 1, Math.max(0, (spell.tier || 1) - 1))];
}

export function effectiveCost(spell, magic) {
  const efficiency = Math.max(0, Math.min(100, Number(magic?.efficiency) || 0));
  const discount = efficiency / 250;
  return Math.max(1, Math.ceil(spell.manaCost * (1 - discount)));
}

export function resolveSchoolEffect(spell, attacker, defender = {}) {
  const identity = SCHOOL_IDENTITY[spell.school];
  if (!identity) return { ok: false, message: "Unknown school." };
  const role = spellRole(spell);
  const control = Math.max(0, Math.min(100, attacker.magicState?.control || 0));
  const scale = 0.4 + control / 200;
  const base = Math.max(1, Math.round(spell.manaCost * scale));
  const result = {
    ok: true,
    school: spell.school,
    kind: identity.kind,
    damageType: identity.damageType,
    role,
    damage: 0,
    heal: 0,
    burn: 0,
    ward: 0,
    drain: 0,
    displace: 0,
    reveal: false,
    delay: 0,
    amplify: 0,
    selfDamage: 0,
    message: ""
  };
  if (identity.kind === "burn") {
    result.damage = role === "defense" ? Math.ceil(base * 0.4) : base;
    result.burn = role === "utility" ? 1 : role === "apex" ? 4 : 2;
  } else if (identity.kind === "pressure") {
    result.damage = role === "utility" || role === "major-utility" ? Math.ceil(base * 0.3) : base;
    result.heal = role === "utility" || role === "major-utility" ? Math.ceil(base * 0.6) : 0;
  } else if (identity.kind === "fortify") {
    result.ward = role === "strike" || role === "major-strike" ? Math.ceil(base * 0.3) : base;
    result.damage = role === "strike" || role === "major-strike" || role === "apex" ? base : 0;
  } else if (identity.kind === "displace") {
    result.damage = role === "utility" || role === "defense" ? 0 : Math.ceil(base * 0.8);
    result.displace = role === "utility" || role === "major-utility" || role === "apex" ? 1 : 0;
  } else if (identity.kind === "reveal") {
    result.reveal = true;
    result.ward = role === "defense" || role === "apex" ? base : Math.ceil(base * 0.4);
    result.damage = role === "strike" || role === "major-strike" ? base : 0;
  } else if (identity.kind === "drain") {
    result.drain = Math.ceil(base * 0.5);
    result.damage = role === "utility" ? 0 : Math.ceil(base * 0.7);
  } else if (identity.kind === "heal") {
    result.heal = base;
    result.damage = role === "strike" || role === "major-strike" || role === "apex" ? Math.ceil(base * 0.4) : 0;
  } else if (identity.kind === "amplify") {
    result.amplify = role === "defense" || role === "utility" ? 1 : 2;
    result.damage = role === "strike" || role === "major-strike" || role === "apex" ? base : Math.ceil(base * 0.3);
  } else if (identity.kind === "place") {
    result.displace = 1;
    result.damage = role === "strike" || role === "major-strike" || role === "apex" ? base : 0;
  } else if (identity.kind === "tempo") {
    result.delay = role === "strike" || role === "major-strike" ? 0 : 1;
    result.damage = role === "strike" || role === "major-strike" || role === "apex" ? base : 0;
  } else if (identity.kind === "command") {
    result.damage = role === "strike" || role === "major-strike" || role === "apex" ? Math.ceil(base * 0.6) : 0;
    result.reveal = role === "utility" || role === "control";
  } else if (identity.kind === "unravel") {
    result.damage = Math.ceil(base * 1.25);
    result.selfDamage = role === "apex" || role === "major-strike" ? Math.ceil(base * 0.15) : 1;
  }
  const parts = [];
  if (result.damage) parts.push(result.damage + " " + result.damageType);
  if (result.heal) parts.push("heal " + result.heal);
  if (result.burn) parts.push("burn " + result.burn);
  if (result.ward) parts.push("ward " + result.ward);
  if (result.drain) parts.push("drain " + result.drain);
  if (result.displace) parts.push("displace");
  if (result.reveal) parts.push("reveal");
  if (result.delay) parts.push("delay");
  if (result.amplify) parts.push("amplify");
  if (result.selfDamage) parts.push("self " + result.selfDamage);
  result.message = spell.name + " (" + identity.kind + "): " + (parts.join(", ") || "no effect") + ".";
  result.purpose = spellPurpose(spell);
  result.signature = spell.id + ":" + identity.kind + ":" + role;
  return result;
}

export function distinctEffects() {
  const kinds = new Set(Object.values(SCHOOL_IDENTITY).map(item => item.kind));
  return kinds.size;
}

export function spellById(id) {
  return getSpell(id);
}
