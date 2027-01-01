// Phase 51: Kingdom bulletin and chronicle expansion.
// Player-facing reports summarize verified world events and their consequences
// with traceable event IDs. No new money, rewards, rank promotion, or invented canon.

export const BULLETIN_MAX_ENTRIES = 12;
export const BULLETIN_HISTORY_CAP = 36;

export function createBulletinState() {
  return { version: 1, current: [], history: [], lastGeneratedMonth: 0 };
}

export function ensureBulletinState(world) {
  if (!world || typeof world !== "object") return createBulletinState();
  if (!world.bulletin || world.bulletin.version !== 1) world.bulletin = createBulletinState();
  return world.bulletin;
}

const cleanId = v => String(v || "").trim().slice(0, 96);
const clampText = t => String(t || "").replace(/\s+/g, " ").trim().slice(0, 240);

/**
 * Build a deterministic bulletin from verified chronicle/event records.
 * Only entries with a stable id are included. Summaries are derived, not invented.
 */
export function generateKingdomBulletin(world, { month = 0, kingdomId = "vaeldorn" } = {}) {
  const bulletin = ensureBulletinState(world);
  const next = structuredClone(bulletin);
  const entries = [];

  // Prefer livingLedger.chronicle (economic/world events) then world.chronicle.
  const sources = [
    ...(Array.isArray(world?.livingLedger?.chronicle) ? world.livingLedger.chronicle : []),
    ...(Array.isArray(world?.chronicle) ? world.chronicle : [])
  ];

  const seen = new Set();
  for (const entry of sources) {
    const id = cleanId(entry?.id || entry?.eventId);
    if (!id || seen.has(id)) continue;
    seen.add(id);

    const text = clampText(entry.text || entry.summary || entry.message || "Recorded world event");
    const kind = cleanId(entry.kind || entry.type || "event") || "event";
    const date = cleanId(entry.date || entry.month || "") || "";

    entries.push({
      id,
      sourceEventId: id,
      kind,
      date,
      summary: text,
      kingdomId: cleanId(entry.kingdomId || kingdomId) || "vaeldorn",
      verified: true
    });

    if (entries.length >= BULLETIN_MAX_ENTRIES) break;
  }

  // Archive previous current bulletin.
  if (next.current.length) {
    next.history.unshift(...next.current.map(e => ({ ...e, archivedMonth: next.lastGeneratedMonth })));
    next.history = next.history.slice(0, BULLETIN_HISTORY_CAP);
  }

  next.current = entries;
  next.lastGeneratedMonth = Number.isInteger(month) && month >= 0 ? month : next.lastGeneratedMonth;

  return { bulletin: next, entries, count: entries.length, ok: true };
}

export function applyMonthlyBulletin(world, { month = 0, kingdomId = "vaeldorn" } = {}) {
  const result = generateKingdomBulletin(world, { month, kingdomId });
  world.bulletin = result.bulletin;
  return result;
}
