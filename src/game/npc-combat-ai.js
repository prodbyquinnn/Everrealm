// Deterministic NPC combat decisions. Does not award progression.

export function chooseNpcAction(npc, player, seed = 1) {
  const aggressive = ((seed + (npc.name || "").length) % 3) !== 0;
  if ((npc.health ?? 100) < 25) return { action: "withdraw", message: npc.name + " breaks off." };
  if (aggressive && npc.spell) return { action: "cast", spellId: npc.spell, message: npc.name + " prepares " + npc.spell + "." };
  return { action: "strike", message: npc.name + " strikes." };
}

export function resolveNpcStrike(npc, player) {
  const damage = 4 + ((npc.skill || 1) % 6);
  player.health = Math.max(0, player.health - damage);
  return { ok: true, message: npc.name + " hits for " + damage + ". Your health is " + player.health + ".", damage };
}
