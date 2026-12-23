// Household, children, wills, and succession on existing assets.

const PERSONALITIES = ["steady", "curious", "restless", "gentle"];
const AMBITIONS = ["craft", "study", "trade", "service"];

export function createHousehold() {
  return { version: 2, spouse: null, children: [], will: null, settled: false, legacy: [], reputation: 0, events: [] };
}

export function ensureHousehold(player) {
  if (!player.household || ![1, 2].includes(player.household.version)) {
    player.household = { ...createHousehold(), ...(player.household || {}) };
  }
  player.household.version = 2;
  if (!Array.isArray(player.household.children)) player.household.children = [];
  if (!Array.isArray(player.household.legacy)) player.household.legacy = [];
  if (!Array.isArray(player.household.events)) player.household.events = [];
  if (!Number.isFinite(player.household.reputation)) player.household.reputation = 0;
  for (const child of player.household.children) {
    child.personality ||= "steady";
    child.ambition ||= "study";
    child.skills ||= { knowledge: 0, craft: 0, social: 0 };
    child.siblings ||= {};
  }
  return player.household;
}

export function householdCapacity(player) {
  const owned = player.housing?.ownedProperties?.length || 0;
  return Math.min(6, 2 + owned);
}

export function marryNpc(player, npc) {
  const house = ensureHousehold(player);
  if (player.age < 16) return { ok: false, message: "Marriage is closed until adulthood." };
  if (house.spouse) return { ok: false, message: "Already married." };
  if (!npc) return { ok: false, message: "That person is not here." };
  if ((npc.relationship || 0) < 20) return { ok: false, message: "The bond is not strong enough to marry." };
  house.spouse = { id: npc.id, name: npc.name, relationship: npc.relationship, age: npc.age || 18 };
  npc.relationship = Math.min(100, (npc.relationship || 0) + 10);
  house.reputation = Math.min(100, house.reputation + 2);
  return { ok: true, message: "Married " + npc.name + "." };
}

export function haveChild(player, year) {
  const house = ensureHousehold(player);
  if (!house.spouse) return { ok: false, message: "A spouse is required." };
  const cap = householdCapacity(player);
  if (house.children.length >= cap) return { ok: false, message: "The household has no safe room for another child." };
  const index = house.children.length;
  const child = {
    id: "child-" + (index + 1) + "-" + (year || player.year || 0),
    name: player.lastName ? "Child " + (index + 1) + " " + player.lastName : "Child " + (index + 1),
    age: 0,
    relationship: 40,
    personality: PERSONALITIES[index % PERSONALITIES.length],
    ambition: AMBITIONS[index % AMBITIONS.length],
    skills: { knowledge: 0, craft: 0, social: 0 },
    siblings: {},
    parentIds: [player.name, house.spouse.id]
  };
  for (const sibling of house.children) {
    const bond = sibling.personality === child.personality ? 8 : 2;
    child.siblings[sibling.id] = bond;
    sibling.siblings[child.id] = bond;
  }
  house.children.push(child);
  return { ok: true, message: child.name + " is born.", child };
}

export function advanceHouseholdYear(player) {
  const house = ensureHousehold(player);
  const notes = [];
  for (const child of house.children) {
    child.age += 1;
    const skill = child.ambition === "craft" ? "craft" : child.ambition === "service" ? "social" : "knowledge";
    if (child.age >= 6) child.skills[skill] += child.personality === "curious" ? 2 : 1;
    child.relationship = Math.min(100, (child.relationship || 0) + (child.personality === "gentle" ? 2 : 1));
    notes.push(child.name + " is now " + child.age);
  }
  for (let i = 0; i < house.children.length; i++) {
    for (let j = i + 1; j < house.children.length; j++) {
      const a = house.children[i], b = house.children[j];
      if (Math.abs(a.age - b.age) <= 2 && a.ambition === b.ambition) {
        a.siblings[b.id] = Math.max(0, (a.siblings[b.id] || 0) - 1);
        b.siblings[a.id] = Math.max(0, (b.siblings[a.id] || 0) - 1);
        notes.push(a.name + " and " + b.name + " compete");
      }
    }
  }
  if (house.children.length) {
    house.reputation = Math.min(100, house.reputation + 1);
    house.events.push({ year: player.year, text: "The household marked another year." });
    house.events = house.events.slice(-12);
  }
  return notes;
}

export function setWill(player, heirId) {
  const house = ensureHousehold(player);
  const heirs = [house.spouse, ...house.children].filter(Boolean);
  const heir = heirs.find(item => item.id === heirId);
  if (!heir) return { ok: false, message: "The will must name a spouse or child." };
  if (house.children.includes(heir) && heir.age < 16) return { ok: false, message: "A minor child cannot be the sole heir." };
  house.will = { heirId: heir.id, heirName: heir.name };
  return { ok: true, message: "Will names " + heir.name + " as heir." };
}

export function settleEstate(player) {
  const house = ensureHousehold(player);
  if (house.settled) return { ok: false, message: "The estate has already been settled." };
  if (!house.will) return { ok: false, message: "Write a will first." };
  const heir = [house.spouse, ...house.children].find(item => item && item.id === house.will.heirId);
  if (!heir) return { ok: false, message: "The named heir is gone." };
  if (house.children.includes(heir) && heir.age < 16) return { ok: false, message: "A minor cannot take the estate." };
  const debt = Math.max(0, player.finance?.debt || 0);
  const transferable = Math.max(0, (player.money || 0) - debt);
  const properties = [...(player.housing?.ownedProperties || [])];
  const businesses = [...(player.businesses || [])];
  heir.inheritance = {
    money: transferable,
    propertyIds: properties.map(item => item.id),
    businessIds: businesses.map(item => item.id),
    debt
  };
  player.money = (player.money || 0) - transferable;
  if (player.finance) player.finance.debt = debt;
  player.housing.ownedProperties = [];
  player.housing.homeId = null;
  player.properties = [];
  player.businesses = [];
  player.business = null;
  player.activeBusinessId = null;
  house.settled = true;
  house.legacy.push({ heirId: heir.id, heirName: heir.name, money: transferable, properties: properties.length, businesses: businesses.length, year: player.year });
  return { ok: true, message: "Estate settled on " + heir.name + ". Assets were transferred once.", heir, transferable };
}
