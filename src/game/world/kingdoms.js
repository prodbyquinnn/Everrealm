// Consolidated foundation: twelve-kingdom catalog. Canon from Phase 39C.

export const KINGDOMS = [
  { id: "vaeldorn", name: "Vaeldorn", capitalId: "vaeldorn", cityIds: ["vaeldorn", "stonewake-city", "riverfen", "guildhaven", "eastwatch"], government: "noble-council-monarchy", economy: "commerce-guilds-administration", culture: "administrative-guild", naming: "vaeldorn", neighbors: ["thornwald", "marrowfen", "velthara", "highreach"], seaLinks: [], marketModifiers: { books: 1.2, "mana-crystal": 1.1 } },
  { id: "dravak", name: "Dravak", capitalId: "dravak-hold", cityIds: ["dravak-hold", "redvein", "shieldmark", "quarrygate"], government: "elective-monarchy", economy: "mining-arms-stone", culture: "duty-fortification", naming: "dravak", neighbors: ["highreach", "korvath", "lirien"], seaLinks: [], marketModifiers: { "iron-ore": 1.5, grain: 0.7 } },
  { id: "noxhaven", name: "Noxhaven", capitalId: "noxhaven", cityIds: ["noxhaven", "tidewharf", "ledgerport", "quietbay"], government: "merchant-oligarchy", economy: "shipping-finance", culture: "contracts-discretion", naming: "noxhaven", neighbors: ["velthara", "sable-coast"], seaLinks: ["marrowfen"], marketModifiers: { tea: 1.2, jewelry: 1.1 } },
  { id: "ashenmere", name: "Ashenmere", capitalId: "cinderport", cityIds: ["cinderport", "oakreach", "saltpine", "keelward"], government: "hereditary-duchy", economy: "timber-ships-fish", culture: "shipwright-forester", naming: "ashenmere", neighbors: ["thornwald", "korvath"], seaLinks: [], marketModifiers: { timber: 1.6, "iron-ore": 0.6 } },
  { id: "velthara", name: "Velthara", capitalId: "sunspire", cityIds: ["sunspire", "whiteloam", "hymnfield", "glassroad", "mercyholt"], government: "theocratic-monarchy", economy: "textiles-pilgrimage", culture: "temple-textile", naming: "velthara", neighbors: ["vaeldorn", "noxhaven", "highreach", "marrowfen"], seaLinks: [], marketModifiers: { silk: 1.3, grain: 1.1 } },
  { id: "korvath", name: "Korvath", capitalId: "irondeep", cityIds: ["irondeep", "cinderclan", "frostforge"], government: "clan-confederacy", economy: "forge-ore", culture: "clan-forge", naming: "korvath", neighbors: ["highreach", "dravak", "ashenmere"], seaLinks: [], marketModifiers: { "iron-ore": 1.4, tools: 1.2 } },
  { id: "lirien", name: "Lirien", capitalId: "mistgate", cityIds: ["mistgate", "quillhaven", "resonant", "pactbridge"], government: "scholar-republic", economy: "ink-lore-pacts", culture: "scholarly", naming: "lirien", neighbors: ["highreach", "dravak", "caelstrom"], seaLinks: [], marketModifiers: { books: 1.4, "focus-ink": 1.2 } },
  { id: "thornwald", name: "Thornwald", capitalId: "briarhold", cityIds: ["briarhold", "mossmere", "wayshade"], government: "forest-stewardship", economy: "timber-herbs", culture: "woodland", naming: "thornwald", neighbors: ["ashenmere", "vaeldorn", "marrowfen"], seaLinks: [], marketModifiers: { timber: 1.3, herbs: 1.4 } },
  { id: "sable-coast", name: "Sable Coast", capitalId: "blackhaven", cityIds: ["blackhaven", "pearlstrand", "wrecklight", "galehook"], government: "harbor-charter", economy: "salvage-pearls", culture: "coastal-charter", naming: "sable", neighbors: ["noxhaven"], seaLinks: [], marketModifiers: { fish: 1.3, jewelry: 1.2 } },
  { id: "highreach", name: "Highreach", capitalId: "aerie", cityIds: ["aerie", "watchspire", "stoneletter"], government: "pass-wardens", economy: "tolls-stone", culture: "mountain-warden", naming: "highreach", neighbors: ["vaeldorn", "dravak", "korvath", "lirien", "velthara"], seaLinks: [], marketModifiers: { stone: 1.3, "mana-crystal": 1.2 } },
  { id: "marrowfen", name: "Marrowfen", capitalId: "stillwater", cityIds: ["stillwater", "reedmarket", "lowbridge"], government: "fen-council", economy: "reeds-trade", culture: "fen-trade", naming: "marrowfen", neighbors: ["thornwald", "vaeldorn", "velthara"], seaLinks: ["noxhaven"], marketModifiers: { herbs: 1.2, fish: 1.1 } },
  { id: "caelstrom", name: "Caelstrom", capitalId: "stormbreak", cityIds: ["stormbreak", "riftwatch", "claim", "lastlight"], government: "hazard-charter", economy: "rift-salvage", culture: "storm-charter", naming: "caelstrom", neighbors: ["lirien"], seaLinks: [], marketModifiers: { "school-essence": 1.4, "mana-crystal": 1.3 } }
];

export function allCityIds() {
  return KINGDOMS.flatMap(k => k.cityIds);
}

export function getKingdom(id) {
  return KINGDOMS.find(k => k.id === id) || null;
}

export function kingdomForCity(cityId) {
  return KINGDOMS.find(k => k.cityIds.includes(cityId)) || null;
}

export function validateKingdomCanon() {
  if (KINGDOMS.length !== 12) throw new Error("kingdom count");
  const cities = allCityIds();
  if (cities.length !== 46 || new Set(cities).size !== 46) throw new Error("city count");
  for (const k of KINGDOMS) {
    if (!k.cityIds.includes(k.capitalId)) throw new Error(k.id + " capital");
    if (k.cityIds.length < 3 || k.cityIds.length > 7) throw new Error(k.id + " city range");
  }
  const vael = getKingdom("vaeldorn");
  const ashen = getKingdom("ashenmere");
  if (vael.neighbors.includes("ashenmere") || ashen.neighbors.includes("vaeldorn")) throw new Error("Ashenmere-Vaeldorn border");
  if (!getKingdom("thornwald").neighbors.includes("vaeldorn") || !getKingdom("thornwald").neighbors.includes("ashenmere")) throw new Error("Thornwald buffer");
  if (getKingdom("dravak").neighbors.includes("caelstrom") || getKingdom("caelstrom").neighbors.includes("dravak")) throw new Error("Dravak-Caelstrom land");
  if (getKingdom("noxhaven").neighbors.includes("marrowfen")) throw new Error("Noxhaven-Marrowfen must be sea");
  if (!getKingdom("noxhaven").seaLinks.includes("marrowfen")) throw new Error("missing sea link");
  return true;
}
