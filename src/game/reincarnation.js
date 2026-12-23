// Age-zero reincarnation, cultural names, and childhood decisions with lasting effects.

import { KINGDOMS } from "./world/kingdoms.js";

const NAMES = {
  vaeldorn: {
    first: ["Alden", "Mira", "Cedric", "Liora", "Tamsin", "Rowan", "Edmund", "Sable", "Corin", "Nessa", "Perrin", "Elspeth", "Gareth", "Isolde", "Maren"],
    last: ["Ashford", "Vale", "Redmere", "Holt", "Quill", "Stonebridge", "Harwick", "Darrow", "Pell", "Voss"]
  },
  ashenmere: {
    first: ["Kael", "Nyx", "Soren", "Vesper", "Ash", "Rook", "Mara", "Thorne", "Iven", "Sable", "Quill", "Neris"],
    last: ["Blackfen", "Cinder", "Mourn", "Ashfall", "Rookwood", "Dusk", "Ember", "Harrow"]
  },
  velthara: {
    first: ["Aurelia", "Caius", "Lumen", "Seraphine", "Orin", "Talia", "Helios", "Mirae", "Solen", "Dara", "Ilya", "Pax"],
    last: ["Dawnward", "Sunspire", "Hymn", "Whiteloam", "Mercy", "Glass", "Vesper", "Aure"]
  },
  dravak: {
    first: ["Borin", "Hesta", "Krag", "Ysolde", "Torin", "Varga", "Dain", "Mira", "Skarn", "Elda", "Rurik", "Nessa"],
    last: ["Irondeep", "Stonewake", "Forge", "Deepwell", "Kizu", "Anvil", "Basalt", "Ore"]
  },
  default: {
    first: ["Ari", "Bram", "Cora", "Dain", "Ela", "Finn", "Gwen", "Haru", "Ivo", "Joss", "Kira", "Lark", "Milo", "Nia", "Oren", "Pia", "Quin", "Rin", "Sera", "Tov"],
    last: ["Reed", "Moss", "Wren", "Field", "Shore", "Glen", "Brook", "Hill", "Marsh", "Wood"]
  }
};

function pick(list, seed) {
  return list[Math.abs(seed) % list.length];
}

export function createBirth(character = {}) {
  const seed = Number.isInteger(character.seed) ? character.seed : 1042;
  const kingdom = KINGDOMS.find(item => item.id === character.kingdomId) || KINGDOMS[Math.abs(seed) % KINGDOMS.length];
  const names = NAMES[kingdom.naming] || NAMES.default;
  const first = character.firstName || pick(names.first, seed);
  const last = character.lastName || pick(names.last, seed * 17 + 3);
  const fullName = character.name || (first + " " + last);
  const standing = ["modest", "common", "guild"][Math.abs(seed) % 3];
  const family = {
    standing,
    parentA: pick(names.first, seed + 11) + " " + last,
    parentB: pick(names.first, seed + 29) + " " + last,
    mother: pick(names.first, seed + 11) + " " + last,
    father: pick(names.first, seed + 29) + " " + last,
    household: standing === "guild" ? "workshop" : standing === "common" ? "cottage" : "shared-room"
  };
  return {
    name: fullName,
    firstName: first,
    lastName: last,
    age: 0,
    stage: "infancy",
    kingdomId: kingdom.id,
    birthplace: kingdom.capitalId,
    family,
    childhood: {
      milestones: [],
      decisions: [],
      disadvantages: family.standing === "modest" ? ["limited-tutors"] : [],
      advantages: family.standing === "guild" ? ["guild-intro"] : family.standing === "common" ? ["local-friends"] : []
    }
  };
}

export function lifeStage(age) {
  if (age < 2) return "infancy";
  if (age < 6) return "early-childhood";
  if (age < 12) return "childhood";
  if (age < 16) return "adolescence";
  if (age < 60) return "adulthood";
  return "elder";
}

export const CHILDHOOD_DECISIONS = [
  { id: "help-household", ages: [6, 8], skill: "craft", amount: 1, trait: "dutiful", text: "Helped the household and learned useful work." },
  { id: "study-with-sibling", ages: [6, 8, 10], skill: "knowledge", amount: 1, trait: "studious", text: "Studied beside family and improved reading." },
  { id: "street-games", ages: [8, 10], skill: "fitness", amount: 1, trait: "nimble", text: "Played hard and gained fitness." },
  { id: "market-errands", ages: [10, 12], skill: "business", amount: 1, trait: "observant", text: "Ran market errands and learned prices." },
  { id: "apprentice-taste", ages: [12, 14], skill: "craft", amount: 1, trait: "apprentice-curious", text: "Tried a workshop without locking a career." },
  { id: "keep-watch", ages: [12, 14], skill: "exploration", amount: 1, trait: "watchful", text: "Kept watch and learned the local paths." }
];

export function availableChildhoodDecisions(player) {
  if (!player || player.age >= 16) return [];
  const taken = new Set((player.childhood?.decisions || []).map(item => item.id));
  return CHILDHOOD_DECISIONS.filter(item => item.ages.includes(player.age) && !taken.has(item.id));
}

export function applyChildhoodDecision(player, id) {
  if (player.age >= 16) return { ok: false, message: "Childhood decisions are closed." };
  const choice = CHILDHOOD_DECISIONS.find(item => item.id === id);
  if (!choice || !choice.ages.includes(player.age)) return { ok: false, message: "That decision is not available." };
  if (!player.childhood) player.childhood = { milestones: [], decisions: [], disadvantages: [], advantages: [] };
  if (player.childhood.decisions.some(item => item.id === id)) return { ok: false, message: "Already chosen." };
  player.skills[choice.skill] = (player.skills[choice.skill] || 0) + choice.amount;
  player.traits = [...new Set([...(player.traits || []), choice.trait])];
  player.childhood.decisions.push({ id, age: player.age, skill: choice.skill });
  return { ok: true, message: choice.text };
}

export function applyChildhoodMonth(player) {
  if (player.age >= 16) return { ok: false, message: "Childhood months are closed." };
  if (!player.childhood) player.childhood = { milestones: [], decisions: [], disadvantages: [], advantages: [] };
  const key = "month-" + player.year + "-" + player.month;
  if (player.childhood.months?.includes(key)) return { ok: false, message: "This month's childhood activity is already done." };
  player.childhood.months = [...(player.childhood.months || []), key];
  const skill = player.family?.standing === "guild" ? "craft" : player.family?.standing === "modest" ? "fitness" : "knowledge";
  player.skills[skill] = (player.skills[skill] || 0) + 1;
  return { ok: true, message: "A quiet childhood month improved " + skill + ". No career was chosen." };
}

export function advanceChildhood(player) {
  player.stage = lifeStage(player.age);
  if (!player.childhood) player.childhood = { milestones: [], decisions: [], disadvantages: [], advantages: [] };
  if (player.age === 6 && !player.childhood.milestones.includes("first-lessons")) {
    player.childhood.milestones.push("first-lessons");
    player.skills.knowledge = (player.skills.knowledge || 0) + (player.family?.standing === "guild" ? 1 : 0);
  }
  if (player.age === 12 && !player.childhood.milestones.includes("apprentice-age")) {
    player.childhood.milestones.push("apprentice-age");
  }
  return player;
}
