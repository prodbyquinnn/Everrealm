// Age-zero reincarnation. New lives begin at age 0 with generated family and names.
// Existing saves are never rewritten to age zero.

import { getKingdom, KINGDOMS } from "./world/kingdoms.js";

const NAMES = {
  vaeldorn: { first: ["Arielle", "Corin", "Mara", "Edric", "Liora", "Tamsin", "Bren", "Isolde", "Quinn", "Sable", "Harlan", "Nessa"], last: ["Veyne", "Hart", "Colwen", "Ashford", "Pell", "Darrow", "Keene", "Marlowe"] },
  dravak: { first: ["Torven", "Hesta", "Bram", "Kessa", "Ulric", "Dagna", "Rurik", "Mira"], last: ["Stonevein", "Redhelm", "Quarry", "Shieldborn", "Holdfast"] },
  noxhaven: { first: ["Vesper", "Cade", "Lira", "Ostin", "Nim", "Selka", "Jory", "Pia"], last: ["Ledger", "Wharf", "Tide", "Quiet", "Coinwell"] },
  ashenmere: { first: ["Ash", "Rowan", "Bryn", "Keel", "Willa", "Fen", "Oak", "Salt"], last: ["Pine", "Cinder", "Keelward", "Oakreach", "Shipwright"] },
  velthara: { first: ["Solenne", "Hymn", "Mercy", "Aldric", "Lumen", "Cress", "Piety", "Dawn"], last: ["Sunspire", "Loam", "Glass", "Holt", "Vesper"] },
  korvath: { first: ["Grim", "Hilda", "Borin", "Svala", "Korr", "Ember", "Thrain", "Ylva"], last: ["Irondeep", "Cinderclan", "Frost", "Forgekin", "Anvil"] },
  lirien: { first: ["Quill", "Seren", "Pact", "Elowen", "Myth", "Calder", "Ilyra", "Nox"], last: ["Mistgate", "Resonant", "Quillhaven", "Pactbridge", "Ink"] },
  thornwald: { first: ["Briar", "Moss", "Shade", "Thorn", "Willow", "Fern", "Holt", "Reed"], last: ["Briarhold", "Wayshade", "Mossmere", "Greenmantle"] },
  sable: { first: ["Gale", "Pearl", "Wreck", "Hook", "Morrow", "Sable", "Tide", "Maris"], last: ["Blackhaven", "Strand", "Wrecklight", "Galehook"] },
  highreach: { first: ["Aerie", "Spire", "Stone", "Warden", "Peak", "Kite", "Ridge", "Vale"], last: ["Watchspire", "Stoneletter", "Highwarden", "Pass"] },
  marrowfen: { first: ["Reed", "Still", "Low", "Fen", "Marsh", "Brine", "Sedge", "Mire"], last: ["Stillwater", "Reedmarket", "Lowbridge", "Fenwright"] },
  caelstrom: { first: ["Storm", "Rift", "Claim", "Last", "Gale", "Break", "Surge", "Nyx"], last: ["Stormbreak", "Riftwatch", "Lastlight", "Claim"] }
};

function pick(list, seed, salt) {
  const n = Math.abs((seed * 1103515245 + salt) >>> 0) % list.length;
  return list[n];
}

export function generateName(kingdomId, seed) {
  const table = NAMES[kingdomId] || NAMES.vaeldorn;
  const first = pick(table.first, seed, 17);
  const last = pick(table.last, seed, 91);
  return { first, last, full: first + " " + last };
}

export function createBirth(character = {}) {
  const seed = Number.isInteger(character.seed) ? character.seed : (Date.now() % 100000) + 1;
  const kingdomId = character.kingdomId && getKingdom(character.kingdomId) ? character.kingdomId : KINGDOMS[seed % KINGDOMS.length].id;
  const kingdom = getKingdom(kingdomId);
  const birthplace = character.birthplace || kingdom.capitalId;
  const names = character.name ? { full: character.name.trim(), first: character.name.trim().split(" ")[0], last: character.name.trim().split(" ").slice(1).join(" ") || "Born" } : generateName(kingdomId, seed);
  const family = {
    mother: generateName(kingdomId, seed + 3).full,
    father: generateName(kingdomId, seed + 7).full,
    household: kingdom.culture,
    standing: ["modest", "guild", "rural", "merchant", "warden"][seed % 5],
    siblings: seed % 4
  };
  return {
    age: 0,
    stage: "infancy",
    name: names.full,
    firstName: names.first,
    lastName: names.last,
    kingdomId,
    birthplace,
    family,
    childhood: { milestones: [], disadvantages: family.standing === "modest" ? ["limited-tutors"] : [], advantages: family.standing === "guild" ? ["guild-intro"] : [] }
  };
}

export function lifeStage(age) {
  if (age < 2) return "infancy";
  if (age < 6) return "early-childhood";
  if (age < 12) return "childhood";
  if (age < 16) return "adolescence";
  return "adulthood";
}

export function advanceChildhood(player) {
  player.stage = lifeStage(player.age);
  if (!player.childhood) player.childhood = { milestones: [], disadvantages: [], advantages: [] };
  if (player.age === 6 && !player.childhood.milestones.includes("first-lessons")) {
    player.childhood.milestones.push("first-lessons");
  }
  if (player.age === 12 && !player.childhood.milestones.includes("apprentice-age")) {
    player.childhood.milestones.push("apprentice-age");
  }
  return player;
}
