// Phase 43: guild ranks, contracts, and expeditions on existing organizations.

export const GUILD_RANKS = ["initiate", "member", "veteran"];

export function ensureGuildState(player) {
  if (!player.guild || player.guild.version !== 1) {
    const existing = player.relationships || {};
    const joined = Object.keys(existing).find(id => ["highward-house", "factors-association", "lantern-society"].includes(id));
    player.guild = { version: 1, organizationId: joined || null, rank: joined ? "initiate" : null, contracts: [] };
  }
  return player.guild;
}

export function joinGuild(player, organizations, id) {
  const guild = ensureGuildState(player);
  const org = organizations.find(item => item.id === id);
  if (!org) return { ok: false, message: "Organization not found." };
  if (guild.organizationId && guild.organizationId !== id) return { ok: false, message: "You already belong to one organization." };
  if (guild.organizationId === id) return { ok: false, message: "Already a member." };
  guild.organizationId = id;
  guild.rank = "initiate";
  player.relationships[id] = 1;
  org.members += 1;
  return { ok: true, message: "Joined " + org.name + " as an initiate." };
}

export function offerContract(player, dungeon) {
  const guild = ensureGuildState(player);
  if (!guild.organizationId) return { ok: false, message: "Join a guild before taking a contract." };
  if (guild.contracts.some(item => item.status === "active")) return { ok: false, message: "Finish the active contract first." };
  const contract = {
    id: "contract-" + dungeon.id + "-" + (guild.contracts.length + 1),
    organizationId: guild.organizationId,
    dungeonId: dungeon.id,
    regionId: dungeon.regionId,
    supplies: 5,
    days: 3,
    deadlineMonth: 0,
    reward: 12,
    status: "offered",
    party: []
  };
  guild.contracts.push(contract);
  return { ok: true, contract, message: "Contract offered for " + dungeon.id + "." };
}

export function acceptContract(player, id, month) {
  const guild = ensureGuildState(player);
  const contract = guild.contracts.find(item => item.id === id);
  if (!contract || contract.status !== "offered") return { ok: false, message: "No offered contract." };
  if ((player.inventory?.["basic-tools"] || 0) < contract.supplies) return { ok: false, message: "Not enough supplies." };
  player.inventory["basic-tools"] -= contract.supplies;
  contract.status = "active";
  contract.deadlineMonth = month + 1;
  return { ok: true, message: "Contract accepted. Supplies consumed." };
}

export function setParty(player, contractId, npcIds) {
  const guild = ensureGuildState(player);
  const contract = guild.contracts.find(item => item.id === contractId && item.status === "active");
  if (!contract) return { ok: false, message: "No active contract." };
  const party = [...new Set(npcIds)].slice(0, 3);
  contract.party = party;
  return { ok: true, message: "Party set with " + party.length + " companion(s)." };
}

export function resolveExpedition(player, world, contractId, month) {
  const guild = ensureGuildState(player);
  const contract = guild.contracts.find(item => item.id === contractId);
  if (!contract || contract.status !== "active") return { ok: false, message: "No active contract." };
  if (contract.rewardPaid) return { ok: false, message: "Reward already settled." };
  const dungeon = world.dungeons?.dungeons?.find(item => item.id === contract.dungeonId);
  if (!dungeon) return { ok: false, message: "Dungeon missing." };
  const rankBonus = GUILD_RANKS.indexOf(guild.rank) + 1;
  const partyBonus = contract.party.length;
  const difficulty = Math.max(1, Math.round(dungeon.pressure / 20) - rankBonus - partyBonus);
  const org = world.organizations.find(item => item.id === guild.organizationId);
  if (difficulty > 2) {
    contract.status = "failed";
    contract.rewardPaid = false;
    if (org) org.reputation = Math.max(0, org.reputation - 1);
    return { ok: true, success: false, message: "Expedition failed. No reward paid." };
  }
  if (!org || org.treasury < contract.reward) return { ok: false, message: "Guild treasury cannot pay this reward." };
  org.treasury -= contract.reward;
  player.money += contract.reward;
  dungeon.pressure = Math.max(0, dungeon.pressure - 10);
  contract.status = "completed";
  contract.rewardPaid = true;
  org.reputation += 1;
  return { ok: true, success: true, message: "Expedition succeeded. Pressure reduced and reward paid from guild treasury." };
}

export function expireContracts(player, month) {
  const guild = ensureGuildState(player);
  for (const contract of guild.contracts) {
    if (contract.status === "active" && contract.deadlineMonth && month > contract.deadlineMonth) {
      contract.status = "expired";
    }
  }
  return guild;
}
