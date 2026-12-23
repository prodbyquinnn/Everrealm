// Household, children, wills, and succession on existing assets.

export function createHousehold() {
  return { version: 1, spouse: null, children: [], will: null, settled: false, legacy: [] };
}

export function ensureHousehold(player) {
  if (!player.household || player.household.version !== 1) {
    player.household = { ...createHousehold(), ...(player.household || {}) };
  }
  if (!Array.isArray(player.household.children)) player.household.children = [];
  if (!Array.isArray(player.household.legacy)) player.household.legacy = [];
  return player.household;
}

export function marryNpc(player, npc) {
  const house = ensureHousehold(player);
  if (player.age < 16) return { ok: false, message: "Marriage is closed until adulthood." };
  if (house.spouse) return { ok: false, message: "Already married." };
  if (!npc) return { ok: false, message: "That person is not here." };
  if ((npc.relationship || 0) < 20) return { ok: false, message: "The bond is not strong enough to marry." };
  house.spouse = { id: npc.id, name: npc.name, relationship: npc.relationship, age: npc.age || 18 };
  npc.relationship = Math.min(100, (npc.relationship || 0) + 10);
  return { ok: true, message: "Married " + npc.name + "." };
}

export function haveChild(player, year) {
  const house = ensureHousehold(player);
  if (!house.spouse) return { ok: false, message: "A spouse is required." };
  if (house.children.length >= 4) return { ok: false, message: "The household cannot raise more than four children." };
  const child = {
    id: "child-" + (house.children.length + 1) + "-" + (year || player.year || 0),
    name: player.lastName ? "Child " + (house.children.length + 1) + " " + player.lastName : "Child " + (house.children.length + 1),
    age: 0,
    relationship: 40,
    skills: { knowledge: 0, craft: 0 },
    parentIds: [player.name, house.spouse.id]
  };
  house.children.push(child);
  return { ok: true, message: child.name + " is born.", child };
}

export function advanceHouseholdYear(player) {
  const house = ensureHousehold(player);
  for (const child of house.children) {
    child.age += 1;
    if (child.age >= 6) child.skills.knowledge += 1;
    child.relationship = Math.min(100, (child.relationship || 0) + 1);
  }
  return house.children.map(child => child.name + " is now " + child.age);
}

export function setWill(player, heirId) {
  const house = ensureHousehold(player);
  const heirs = [house.spouse, ...house.children].filter(Boolean);
  const heir = heirs.find(item => item.id === heirId);
  if (!heir) return { ok: false, message: "The will must name a spouse or child." };
  house.will = { heirId: heir.id, heirName: heir.name };
  return { ok: true, message: "Will names " + heir.name + " as heir." };
}

export function settleEstate(player) {
  const house = ensureHousehold(player);
  if (house.settled) return { ok: false, message: "The estate has already been settled." };
  if (!house.will) return { ok: false, message: "Write a will first." };
  const heir = [house.spouse, ...house.children].find(item => item && item.id === house.will.heirId);
  if (!heir) return { ok: false, message: "The named heir is gone." };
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
  player.housing.ownedProperties = [];
  player.housing.homeId = null;
  player.properties = [];
  player.businesses = [];
  player.business = null;
  player.activeBusinessId = null;
  house.settled = true;
  house.legacy.push({ heirId: heir.id, money: transferable, properties: properties.length, businesses: businesses.length });
  return { ok: true, message: "Estate settled on " + heir.name + ". Assets were transferred once.", heir, transferable };
}
