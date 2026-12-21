// Phases 15–16: deterministic NPC presence and schedule resolution, separate from canon-authored identity.
const SLOT_NAMES = ["morning","afternoon","evening"];
export function resolveNpcPresence(npc, locationCatalog, timeSlot) {
  if (!npc || typeof npc.id !== "string" || typeof npc.location !== "string" || !Array.isArray(locationCatalog)) throw new Error("Invalid NPC presence input");
  if (!SLOT_NAMES.includes(timeSlot)) throw new Error("Unknown schedule slot");
  const locationExists = locationCatalog.some(place => place.name === npc.location || place.id === npc.location);
  const activity = npc.schedule?.[timeSlot];
  return { npcId: npc.id, location: locationExists ? npc.location : null, activity: typeof activity === "string" && activity.trim() ? activity : "Following their usual routine", present: locationExists, slot: timeSlot };
}
export function resolveSchedule(npc, day, fallbackLocation = null) {
  if (!npc || typeof npc.id !== "string" || !Number.isInteger(day) || day < 0) throw new Error("Invalid NPC schedule input");
  const schedule = npc.schedule || {};
  const resolved = {};
  for (const slot of SLOT_NAMES) resolved[slot] = typeof schedule[slot] === "string" && schedule[slot].trim() ? schedule[slot] : "Following their usual routine";
  const location = typeof npc.location === "string" && npc.location.trim() ? npc.location : fallbackLocation;
  return { npcId: npc.id, day, location, slots: resolved, scheduleSource: npc.schedule ? "stored" : "deterministic-fallback" };
}
export function canInteractWithNpc(npc, playerLocation, slot, locationCatalog) {
  const presence = resolveNpcPresence(npc, locationCatalog, slot);
  return presence.present && presence.location === playerLocation;
}
export function moveNpc(npc, destination, locationCatalog, eventId) {
  if (!npc || typeof npc.id !== "string" || typeof destination !== "string" || !locationCatalog.some(place => place.name === destination || place.id === destination)) throw new Error("Invalid NPC travel destination");
  if (typeof eventId !== "string" || !eventId.trim()) throw new Error("NPC movement requires an event ID");
  return { ...structuredClone(npc), location: destination, lastMovementEventId: eventId.trim() };
}
