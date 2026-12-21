// Phase 14: pure save envelope, migration registry, deterministic snapshot helpers.
export const SAVE_SCHEMA_VERSION = 1;
export function wrapSave(state, metadata = {}) {
  if (!state || typeof state !== "object" || Array.isArray(state)) throw new Error("Save state must be an object");
  const envelope = { format: "everrealm-save", schemaVersion: SAVE_SCHEMA_VERSION, savedAtTick: Number.isInteger(metadata.tick) && metadata.tick >= 0 ? metadata.tick : 0, checksum: null, state: structuredClone(state) };
  envelope.checksum = stableHash(envelope.state);
  return envelope;
}
export function unwrapSave(envelope) {
  if (!envelope || envelope.format !== "everrealm-save" || envelope.schemaVersion !== SAVE_SCHEMA_VERSION || !envelope.state || typeof envelope.state !== "object") throw new Error("Unsupported save envelope");
  if (envelope.checksum !== stableHash(envelope.state)) throw new Error("Save integrity check failed");
  return structuredClone(envelope.state);
}
export function stableHash(value) {
  const text = canonicalize(value); let hash = 2166136261;
  for (let i = 0; i < text.length; i++) { hash ^= text.charCodeAt(i); hash = Math.imul(hash, 16777619); }
  return (hash >>> 0).toString(16).padStart(8, "0");
}
export function canonicalize(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return "[" + value.map(canonicalize).join(",") + "]";
  return "{" + Object.keys(value).sort().map(key => JSON.stringify(key) + ":" + canonicalize(value[key])).join(",") + "}";
}
export function migrateEnvelope(envelope, migrations = {}) {
  if (!envelope || envelope.format !== "everrealm-save" || !Number.isInteger(envelope.schemaVersion) || envelope.schemaVersion < 1) throw new Error("Invalid save migration source");
  let current = structuredClone(envelope);
  while (current.schemaVersion < SAVE_SCHEMA_VERSION) {
    const migrate = migrations[current.schemaVersion];
    if (typeof migrate !== "function") throw new Error("Missing migration from schema " + current.schemaVersion);
    current = migrate(current);
    if (!current || current.schemaVersion <= envelope.schemaVersion) throw new Error("Migration did not advance save schema");
  }
  return current;
}
export function replayCommands(initialState, commands, reducer) {
  if (!Array.isArray(commands) || typeof reducer !== "function") throw new Error("Replay requires commands and reducer");
  return commands.reduce((state, command) => reducer(structuredClone(state), structuredClone(command)), structuredClone(initialState));
}
