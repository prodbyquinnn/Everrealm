// Canonical travel graph. Engine must use canTravel. No free teleportation.

import { getLocation } from "./locations.js";

export const TRAVEL_EDGES = [
  { from: "vaeldorn", to: "copperrow", mode: "road", cost: 2, minutes: 20, risk: "low", requiresLicense: false },
  { from: "vaeldorn", to: "bellmarket", mode: "road", cost: 2, minutes: 15, risk: "low", requiresLicense: false },
  { from: "vaeldorn", to: "westmere", mode: "road", cost: 3, minutes: 25, risk: "low", requiresLicense: false },
  { from: "vaeldorn", to: "highward", mode: "road", cost: 3, minutes: 25, risk: "low", requiresLicense: false },
  { from: "vaeldorn", to: "gloamwood", mode: "road", cost: 6, minutes: 70, risk: "medium", requiresLicense: false },
  { from: "vaeldorn", to: "kizuana-road", mode: "road", cost: 5, minutes: 60, risk: "medium", requiresLicense: false },
  { from: "kizuana-road", to: "fort-kizuana", mode: "road", cost: 4, minutes: 40, risk: "medium", requiresLicense: false },
  { from: "vaeldorn", to: "stonewake-city", mode: "road", cost: 12, minutes: 160, risk: "low", requiresLicense: false },
  { from: "stonewake-city", to: "stonewake", mode: "road", cost: 3, minutes: 30, risk: "low", requiresLicense: false },
  { from: "vaeldorn", to: "riverfen", mode: "river", cost: 10, minutes: 140, risk: "low", requiresLicense: false },
  { from: "riverfen", to: "stillwater", mode: "river", cost: 12, minutes: 160, risk: "medium", requiresLicense: true, licenseAuthority: "river-pass", passName: "Vael River Pass" },
  { from: "riverfen", to: "vael-river-landing", mode: "river", cost: 4, minutes: 40, risk: "low", requiresLicense: false },
  { from: "vaeldorn", to: "guildhaven", mode: "road", cost: 14, minutes: 180, risk: "low", requiresLicense: false },
  { from: "vaeldorn", to: "eastwatch", mode: "road", cost: 16, minutes: 200, risk: "medium", requiresLicense: false },
  { from: "vaeldorn", to: "briarhold", mode: "road", cost: 18, minutes: 220, risk: "medium", requiresLicense: false },
  { from: "briarhold", to: "cinderport", mode: "road", cost: 16, minutes: 200, risk: "medium", requiresLicense: false },
  { from: "vaeldorn", to: "stillwater", mode: "road", cost: 20, minutes: 240, risk: "medium", requiresLicense: false },
  { from: "vaeldorn", to: "sunspire", mode: "road", cost: 22, minutes: 260, risk: "medium", requiresLicense: false },
  { from: "vaeldorn", to: "westgate-pass", mode: "road", cost: 18, minutes: 220, risk: "medium", requiresLicense: false },
  { from: "westgate-pass", to: "aerie", mode: "pass", cost: 24, minutes: 300, risk: "high", requiresLicense: true, licenseAuthority: "highreach", passName: "Westgate Pass" },
  { from: "aerie", to: "eastgate-pass", mode: "pass", cost: 22, minutes: 280, risk: "high", requiresLicense: true, licenseAuthority: "highreach", passName: "Eastgate Pass" },
  { from: "eastgate-pass", to: "mistgate", mode: "road", cost: 16, minutes: 200, risk: "medium", requiresLicense: false },
  { from: "aerie", to: "southfells-track", mode: "pass", cost: 20, minutes: 260, risk: "high", requiresLicense: true, licenseAuthority: "highreach", passName: "Southfells Track" },
  { from: "southfells-track", to: "sunspire", mode: "road", cost: 14, minutes: 180, risk: "medium", requiresLicense: false },
  { from: "aerie", to: "highreach-foothills", mode: "road", cost: 6, minutes: 80, risk: "low", requiresLicense: false },
  { from: "highreach-foothills", to: "irondeep", mode: "road", cost: 14, minutes: 180, risk: "medium", requiresLicense: false },
  { from: "dravak-hold", to: "irondeep", mode: "road", cost: 18, minutes: 240, risk: "medium", requiresLicense: false },
  { from: "dravak-hold", to: "mistgate", mode: "road", cost: 20, minutes: 260, risk: "medium", requiresLicense: false },
  { from: "mistgate", to: "stormbreak", mode: "road", cost: 28, minutes: 400, risk: "high", requiresLicense: false },
  { from: "noxhaven", to: "stillwater", mode: "sea", cost: 22, minutes: 300, risk: "medium", requiresLicense: false },
  { from: "noxhaven", to: "blackhaven", mode: "road", cost: 16, minutes: 200, risk: "low", requiresLicense: false },
  { from: "noxhaven", to: "sunspire", mode: "road", cost: 18, minutes: 220, risk: "low", requiresLicense: false }
];

export function findEdge(fromId, toId) {
  return TRAVEL_EDGES.find(e => (e.from === fromId && e.to === toId) || (e.from === toId && e.to === fromId)) || null;
}

export function canTravel(fromId, toId, licenses = []) {
  const edge = findEdge(fromId, toId);
  if (!edge) return { ok: false, message: "No approved route connects these places." };
  if (!getLocation(fromId) || !getLocation(toId)) return { ok: false, message: "Unknown location." };
  if (edge.requiresLicense && !licenses.includes(edge.licenseAuthority)) {
    return { ok: false, message: "A " + edge.passName + " license from " + edge.licenseAuthority + " is required." };
  }
  return { ok: true, edge };
}

export function validateTravelGraph() {
  for (const e of TRAVEL_EDGES) {
    if (!getLocation(e.from)) throw new Error("Bad from " + e.from);
    if (!getLocation(e.to)) throw new Error("Bad to " + e.to);
  }
  if (findEdge("cinderport", "vaeldorn") || findEdge("ashenmere", "vaeldorn")) throw new Error("Ashenmere-Vaeldorn edge");
  const landDravakCael = TRAVEL_EDGES.find(e =>
    ((e.from.startsWith("dravak") && e.to.startsWith("storm")) || (e.from.startsWith("storm") && e.to.startsWith("dravak"))) && e.mode !== "sea"
  );
  if (landDravakCael) throw new Error("Dravak-Caelstrom land edge");
  const nox = TRAVEL_EDGES.filter(e => (e.from === "noxhaven" && e.to === "stillwater") || (e.from === "stillwater" && e.to === "noxhaven"));
  if (!nox.length || nox.some(e => e.mode !== "sea")) throw new Error("Noxhaven-Marrowfen sea only");
  const passes = TRAVEL_EDGES.filter(e => e.mode === "pass");
  if (passes.length < 3 || passes.some(p => !p.requiresLicense)) throw new Error("licensed passes");
  return true;
}
