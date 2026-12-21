// Phase 12: deterministic typed event records with stable IDs and idempotent consumers.
const EVENT_TYPES = new Set(["regional-condition-changed","market-shock","route-disrupted","npc-milestone","world-bulletin"]);
export function createWorldEvent({ id, type, regionId = null, tick, source = "simulation", payload = {} }) {
  if (typeof id !== "string" || !id.trim()) throw new Error("Event ID is required");
  if (!EVENT_TYPES.has(type)) throw new Error("Unsupported world event type");
  if (!Number.isInteger(tick) || tick < 0) throw new Error("Event tick must be a non-negative integer");
  if (regionId !== null && (typeof regionId !== "string" || !regionId.trim())) throw new Error("Invalid event region");
  if (typeof source !== "string" || !source.trim() || !payload || typeof payload !== "object" || Array.isArray(payload)) throw new Error("Invalid event source or payload");
  return Object.freeze({ schemaVersion: 1, id: id.trim(), type, regionId, tick, source: source.trim(), payload: structuredClone(payload) });
}
export function appendWorldEvent(history, event, maxEntries = 500) {
  if (!Array.isArray(history) || !Number.isInteger(maxEntries) || maxEntries < 1) throw new Error("Invalid event history");
  const existing = history.find(item => item.id === event.id);
  if (existing) {
    if (JSON.stringify(existing) !== JSON.stringify(event)) throw new Error("Event ID collision with different content");
    return { history: history.slice(), appended: false };
  }
  return { history: [...history, event].slice(-maxEntries), appended: true };
}
export function consumeWorldEvent(consumerState, event, handler) {
  if (!consumerState || !Array.isArray(consumerState.processedEventIds) || typeof handler !== "function") throw new Error("Invalid event consumer");
  if (consumerState.processedEventIds.includes(event.id)) return { state: structuredClone(consumerState), applied: false };
  const next = structuredClone(consumerState);
  const result = handler(next, structuredClone(event));
  const updated = result === undefined ? next : result;
  updated.processedEventIds = [...new Set([...updated.processedEventIds, event.id])].slice(-1000);
  return { state: updated, applied: true };
}
export function createEventConsumerState() { return { processedEventIds: [] }; }
