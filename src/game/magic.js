// Twelve schools, F–SS ranks, mana, control, efficiency. Engine remains authoritative.

export const MAGIC_RANKS = ["F", "E", "D", "C", "B", "A", "S", "SS"];
export const MAX_MANA = 500;
export const MAX_CONTROL = 100;
export const MAX_EFFICIENCY = 100;

export const MAGIC_SCHOOLS = [
  { id: "flame", name: "Flame", identity: "heat, ignition, sustained burn" },
  { id: "water", name: "Water", identity: "flow, pressure, healing mist" },
  { id: "earth", name: "Earth", identity: "weight, fortification, stone" },
  { id: "wind", name: "Wind", identity: "speed, dispersal, travel aid" },
  { id: "light", name: "Light", identity: "revelation, wards, restoration" },
  { id: "shadow", name: "Shadow", identity: "concealment, drain, misdirection" },
  { id: "life", name: "Life", identity: "growth, recovery, vitality" },
  { id: "arcane", name: "Arcane", identity: "structure, amplification, analysis" },
  { id: "space", name: "Space", identity: "distance, storage, placement" },
  { id: "time", name: "Time", identity: "tempo, delay, foresight" },
  { id: "mind", name: "Mind", identity: "focus, empathy, command" },
  { id: "void", name: "Void", identity: "absence, unraveling, risk" }
];

export function createMagicState() {
  return {
    version: 1, mana: 12, manaCapacity: 30, manaRegen: 1, control: 0, efficiency: 0,
    rank: "F", schools: {}, knownSpells: [], lastRegenDay: -1, research: { materials: {}, projects: [] }
  };
}

export function ensureMagicState(player) {
  if (!player.magicState || player.magicState.version !== 1) {
    const existing = player.magicState || {};
    player.magicState = { ...createMagicState(), ...existing, schools: existing.schools || {}, knownSpells: existing.knownSpells || [] };
  }
  const m = player.magicState;
  m.mana = Math.max(0, Math.min(m.manaCapacity || MAX_MANA, Number(m.mana) || 0));
  m.rank = MAGIC_RANKS.includes(m.rank) ? m.rank : "F";
  return m;
}

export function rankIndex(rank) {
  return MAGIC_RANKS.indexOf(rank);
}

export function spendMana(magic, cost) {
  if (!Number.isFinite(cost) || cost < 0) return { ok: false, message: "Invalid mana cost." };
  if (magic.mana < cost) return { ok: false, message: "Not enough mana." };
  magic.mana -= cost;
  return { ok: true, remaining: magic.mana };
}

export function regenMana(magic, day) {
  if (!Number.isInteger(day) || day < 0) return magic;
  if (magic.lastRegenDay === day) return magic;
  const regen = Math.max(0, Math.min(20, Number(magic.manaRegen) || 0));
  magic.mana = Math.min(magic.manaCapacity, magic.mana + regen);
  magic.lastRegenDay = day;
  return magic;
}
