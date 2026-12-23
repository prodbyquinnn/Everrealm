// Unified locations. Preserves the eight existing Vaeldorn IDs.
// stonewake remains Stonewake Crossing. stonewake-city is the city.
// Fort Kizuana is an estate.

import { KINGDOMS, allCityIds, kingdomForCity } from "./kingdoms.js";

const EXISTING_VAELDORN = [
  { id: "vaeldorn", name: "Vaeldorn", kind: "capital", kingdomId: "vaeldorn", parentId: null },
  { id: "copperrow", name: "Copperrow", kind: "district", kingdomId: "vaeldorn", parentId: "vaeldorn" },
  { id: "bellmarket", name: "Bellmarket", kind: "district", kingdomId: "vaeldorn", parentId: "vaeldorn" },
  { id: "westmere", name: "Westmere", kind: "ward", kingdomId: "vaeldorn", parentId: "vaeldorn" },
  { id: "gloamwood", name: "Gloamwood Edge", kind: "woodland", kingdomId: "vaeldorn", parentId: "vaeldorn" },
  { id: "highward", name: "Highward Terrace", kind: "district", kingdomId: "vaeldorn", parentId: "vaeldorn" },
  { id: "stonewake", name: "Stonewake Crossing", kind: "crossing", kingdomId: "vaeldorn", parentId: "stonewake-city" },
  { id: "kizuana-road", name: "Kizuana Road", kind: "route", kingdomId: "vaeldorn", parentId: "vaeldorn" }
];

const CITY_NAMES = {
  vaeldorn: "Vaeldorn", "stonewake-city": "Stonewake", riverfen: "Riverfen", guildhaven: "Guildhaven", eastwatch: "Eastwatch",
  "dravak-hold": "Dravak Hold", redvein: "Redvein", shieldmark: "Shieldmark", quarrygate: "Quarrygate",
  noxhaven: "Noxhaven", tidewharf: "Tidewharf", ledgerport: "Ledgerport", quietbay: "Quietbay",
  cinderport: "Cinderport", oakreach: "Oakreach", saltpine: "Saltpine", keelward: "Keelward",
  sunspire: "Sunspire", whiteloam: "Whiteloam", hymnfield: "Hymnfield", glassroad: "Glassroad", mercyholt: "Mercyholt",
  irondeep: "Irondeep", cinderclan: "Cinderclan", frostforge: "Frostforge",
  mistgate: "Mistgate", quillhaven: "Quillhaven", resonant: "Resonant", pactbridge: "Pactbridge",
  briarhold: "Briarhold", mossmere: "Mossmere", wayshade: "Wayshade",
  blackhaven: "Blackhaven", pearlstrand: "Pearlstrand", wrecklight: "Wrecklight", galehook: "Galehook",
  aerie: "Aerie", watchspire: "Watchspire", stoneletter: "Stoneletter",
  stillwater: "Stillwater", reedmarket: "Reedmarket", lowbridge: "Lowbridge",
  stormbreak: "Stormbreak", riftwatch: "Riftwatch", claim: "Claim", lastlight: "Lastlight"
};

function cityRecords() {
  return allCityIds().filter(id => id !== "vaeldorn").map(id => {
    const kingdom = kingdomForCity(id);
    return {
      id,
      name: CITY_NAMES[id] || id,
      kind: kingdom?.capitalId === id ? "capital" : "city",
      kingdomId: kingdom?.id || null,
      parentId: null
    };
  });
}

export const LOCATIONS = [
  ...EXISTING_VAELDORN,
  ...cityRecords(),
  { id: "fort-kizuana", name: "Fort Kizuana", kind: "estate", kingdomId: "vaeldorn", parentId: "kizuana-road" },
  { id: "westgate-pass", name: "Westgate Pass", kind: "pass", kingdomId: "highreach", parentId: "aerie" },
  { id: "eastgate-pass", name: "Eastgate Pass", kind: "pass", kingdomId: "highreach", parentId: "aerie" },
  { id: "southfells-track", name: "Southfells Track", kind: "pass", kingdomId: "highreach", parentId: "aerie" },
  { id: "highreach-foothills", name: "Highreach Foothills", kind: "route", kingdomId: "highreach", parentId: "aerie" },
  { id: "vael-river-landing", name: "Vael River Landing", kind: "landing", kingdomId: "vaeldorn", parentId: "riverfen" }
];

export const BY_ID = Object.fromEntries(LOCATIONS.map(l => [l.id, l]));

const LEGACY_NAME_TO_ID = {
  Vaeldorn: "vaeldorn", Copperrow: "copperrow", Bellmarket: "bellmarket", Westmere: "westmere",
  "Gloamwood Edge": "gloamwood", "Highward Terrace": "highward", "Stonewake Crossing": "stonewake",
  "Kizuana Road": "kizuana-road"
};

export function getLocation(id) {
  return BY_ID[id] || null;
}

export function resolveLocationId(value) {
  if (!value) return null;
  if (BY_ID[value]) return value;
  if (LEGACY_NAME_TO_ID[value]) return LEGACY_NAME_TO_ID[value];
  return null;
}

export function validateLocations() {
  const preserved = ["vaeldorn", "copperrow", "bellmarket", "westmere", "gloamwood", "highward", "stonewake", "kizuana-road"];
  for (const id of preserved) if (!BY_ID[id]) throw new Error("missing " + id);
  if (BY_ID["stonewake"].name !== "Stonewake Crossing") throw new Error("stonewake name");
  if (BY_ID["stonewake-city"].name !== "Stonewake") throw new Error("stonewake city");
  if (BY_ID["fort-kizuana"].kind !== "estate") throw new Error("fort-kizuana kind");
  const cities = LOCATIONS.filter(l => l.kind === "city" || l.kind === "capital");
  if (cities.length !== 46) throw new Error("location city count " + cities.length);
  if (cities.some(c => !KINGDOMS.some(k => k.id === c.kingdomId))) throw new Error("orphan city");
  return true;
}
