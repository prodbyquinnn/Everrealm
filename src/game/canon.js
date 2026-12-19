/**
 * Canonical setting anchors for The Sovereign of Shadows.
 * Only facts already established in the story bible are encoded here.
 * Unconfirmed details belong in the approval queue, not in invented canon.
 */
export const canon = {
  title: "The Sovereign of Shadows",
  gameTitle: "Everrealm",
  relationship: "Everrealm is a player-driven life simulation set inside the manhwa's established universe.",
  setting: {
    era: "Late-medieval society with advanced engineering",
    kingdomCount: 12,
    magicPrevalence: "Approximately half the population has magic",
    magicRanks: ["F", "E", "D", "C", "B", "A", "S", "SS"],
    legalAdulthood: 16,
    typicalHumanLifespan: "70–100 years",
    currency: {
      bronzePerSilver: 5,
      silverPerGold: 100,
      bronzePerGold: 500,
      approximateUsdPerBronze: 1,
      note: "Story-economy conversion reference, not a real-world exchange rate."
    }
  },
  kingdoms: [
    { id: "vaeldorn", name: "Vaeldorn", status: "named-canon", notes: "Dominion's main base; Riyu resides here." },
    { id: "dravak", name: "Dravak", status: "named-canon", notes: "Established kingdom in the story's political and business sphere." },
    { id: "noxhaven", name: "Noxhaven", status: "named-canon", notes: "Established kingdom; Dominion expansion target." }
  ],
  organizations: [
    { id: "shadow-dominion", name: "Shadow Dominion", alias: "Dominion of Shadows", status: "named-canon" }
  ],
  characters: [
    { id: "riyu-kizuana", name: "Riyu Kizuana", role: "Central protagonist", ageAtKnownBookTwoOpening: 15, status: "named-canon" },
    { id: "tensora-kizuana", name: "Tensora Kizuana", role: "Riyu's younger brother", ageAtKnownBookTwoOpening: 12, status: "named-canon" },
    { id: "nadia", name: "Nadia", role: "Trusted Dominion administrator", status: "named-canon" },
    { id: "evelyne", name: "Evelyne", role: "Senior Dominion real-estate executive", status: "named-canon" },
    { id: "leo", name: "Leo", role: "Noble rival and Dominion business participant", status: "named-canon" }
  ],
  canonRules: [
    "The manhwa and approved story bible are the source of truth.",
    "Do not invent names for the nine kingdoms that are not yet recorded here.",
    "Do not silently rewrite established character ages, relationships, events, or political facts.",
    "Player-created lives may branch into alternate history, but canon events and alternate outcomes must be labeled separately.",
    "New canon facts require Creative Director approval before being treated as established."
  ]
};

export const canonLocations = [
  { id: "vaeldorn", name: "Vaeldorn", kind: "kingdom", canon: true, accessible: true },
  { id: "dravak", name: "Dravak", kind: "kingdom", canon: true, accessible: false },
  { id: "noxhaven", name: "Noxhaven", kind: "kingdom", canon: true, accessible: false },
  { id: "fort-kizuana", name: "Fort Kizuana", kind: "estate", canon: true, accessible: false }
];

export const canonApprovalQueue = [
  "Names and identities of the remaining nine kingdoms",
  "Exact regional map, borders, capitals, and travel distances",
  "Academy name, campus layout, curriculum, and term calendar",
  "Confirmed character schedules and relationship starting states",
  "Exact chapter-by-chapter timeline anchors for player entry points"
];
