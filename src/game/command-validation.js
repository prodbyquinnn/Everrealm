// Phase 13: engine-facing command validation helpers. Costs are derived from rules, never trusted from UI input.
export const ACTION_RULES = Object.freeze({
  study: { minutes: 90, energy: 8 }, train: { minutes: 60, energy: 8 }, social: { minutes: 60, energy: 8 },
  explore: { minutes: 180, energy: 8 }, travel: { minutes: 60, energy: 8 }, "market-trade": { minutes: 15, energy: 8 },
  sleep: { minutes: 0, energy: 0 }, rest: { minutes: 60, energy: 0 }, property: { minutes: 60, energy: 0 },
});
export function validatePlayerCommand(state, command) {
  if (!state?.player || !state?.world || !command || typeof command.type !== "string") return { ok: false, reason: "Malformed command" };
  const rule = ACTION_RULES[command.type];
  if (!rule) return { ok: false, reason: "Action is not in the validated command catalog" };
  if (state.world.pendingEvent && command.type !== "event") return { ok: false, reason: "Resolve the active event first" };
  const player = state.player;
  if (!Number.isFinite(player.energy) || player.energy < rule.energy) return { ok: false, reason: "Insufficient energy" };
  if (!Number.isInteger(player.timeOfDay) || player.timeOfDay + rule.minutes > 22 * 60) return { ok: false, reason: "Not enough time left today" };
  if (command.type === "market-trade" && (!Number.isInteger(command.quantity) || command.quantity < 1 || command.quantity > 100 || !["buy","sell"].includes(command.side) || typeof command.item !== "string")) return { ok: false, reason: "Invalid trade request" };
  return { ok: true, rules: { ...rule } };
}
export function resolveActionCost(actionType, rules = ACTION_RULES) {
  const rule = rules[actionType];
  if (!rule) throw new Error("Unknown action cost");
  return Object.freeze({ minutes: rule.minutes, energy: rule.energy });
}
