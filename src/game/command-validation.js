// Shared engine command contract. The browser UI never supplies trusted costs.
const MINUTES = {
  study:90,"study-course":120,train:60,craft:90,social:60,explore:180,training:90,
  "repair-weapon":30,spar:60,magic:60,rest:60,course:30,apply:30,spell:30,
  travel:60,buy:15,event:0,"event-roll":15,join:30,business:120,
  pursue:10,"set-aside":5,"learn-spell":30,cast:20,examine:60,research:45,
  "research-invest":15,"create-spell":90,"practical-magic":20,"buy-research-material":15,"npc-spar":40,"childhood-decision":10,"childhood-month":15,"dungeon-clear":60,"dungeon-resolve":30,"contract-offer":15,"contract-accept":15,"party-set":10,"expedition-resolve":90,"exchange":15,"borrow":15,"repay":15,"marry":30,"have-child":30,"set-will":10,"settle-estate":20,
  "business-invest":15,"business-restock":30,"business-price":15,"business-hire":30,
  "business-fire":30,"business-draw":10,"business-repay":10,"business-select":0,
  "business-contract":15,"business-contract-cancel":0,"market-trade":15,
  deposit:10,withdraw:10,property:60,"property-rent":30,"property-home":15,
  "property-lease":30,"property-unlease":0,"property-maintain":30,
  "property-leave-rental":0,sleep:0,advance:0,"advance-month":0
};
const FREE_ACTIONS = new Set([
  "sleep","rest","event","event-roll","repair-weapon","property","business",
  "business-invest","business-restock","business-price","business-hire",
  "business-fire","business-draw","business-repay","business-select",
  "business-contract","business-contract-cancel","deposit","withdraw",
  "property-rent","property-home","property-lease","property-unlease",
  "property-maintain","property-leave-rental","advance","advance-month"
]);
const ENERGY = Object.fromEntries(Object.entries(MINUTES).map(([type])=>[
  type, type==="training"?12:type==="spar"?14:FREE_ACTIONS.has(type)?0:8
]));
export const ACTION_RULES = Object.freeze(Object.fromEntries(
  Object.entries(MINUTES).map(([type,minutes])=>[type,Object.freeze({minutes,energy:ENERGY[type]})])
));
export function validatePlayerCommand(state, command, rules = ACTION_RULES) {
  if (!state?.player || !state?.world || !command || typeof command.type !== "string") return { ok:false, reason:"Malformed command" };
  const rule = rules[command.type];
  if (!rule) return { ok:false, reason:"Action is not in the validated command catalog" };
  if (state.world.pendingEvent && command.type !== "event") return { ok:false, reason:"Resolve the active event first" };
  const player = state.player;
  if (!Number.isFinite(player.energy) || player.energy < rule.energy) return { ok:false, reason:"Insufficient energy" };
  if (!Number.isInteger(player.timeOfDay) || player.timeOfDay + rule.minutes > 22*60) return { ok:false, reason:"Not enough time left today" };
  if (command.type === "market-trade" &&
      (!Number.isInteger(command.quantity) || command.quantity < 1 || command.quantity > 100 ||
       !["buy","sell"].includes(command.side) || typeof command.item !== "string")) {
    return { ok:false, reason:"Invalid trade request" };
  }
  if (command.type === "event" && typeof command.choice !== "string") return { ok:false, reason:"Choose a valid event option" };
  if (command.type === "business" && command.businessType !== undefined && typeof command.businessType !== "string") return { ok:false, reason:"Invalid business type" };
  return { ok:true, rules:{...rule} };
}
export function resolveActionCost(actionType, rules = ACTION_RULES) {
  const rule = rules[actionType];
  if (!rule) throw new Error("Unknown action cost");
  return Object.freeze({ minutes:rule.minutes, energy:rule.energy });
}
