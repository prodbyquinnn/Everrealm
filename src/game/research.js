// Research consumes materials. Does not grant items by itself.

import { MAGIC_SCHOOLS } from "./magic.js";

export const RESEARCH_MATERIALS = ["mana-crystal", "focus-ink", "school-essence"];

export function startResearch(magic, school, day) {
  if (!MAGIC_SCHOOLS.some(s => s.id === school)) return { ok: false, message: "Unknown school." };
  magic.research = magic.research || { materials: {}, projects: [] };
  if (magic.research.projects.some(p => p.school === school && !p.complete)) {
    return { ok: false, message: "Research already open for " + school + "." };
  }
  magic.research.projects.push({ school, startedDay: day, progress: 0, complete: false, consumed: {} });
  return { ok: true, message: "Research opened for " + school + "." };
}

export function investResearch(magic, school, material, amount) {
  if (!RESEARCH_MATERIALS.includes(material)) return { ok: false, message: "Not a research material." };
  if (!Number.isInteger(amount) || amount < 1) return { ok: false, message: "Invest a whole amount." };
  const held = magic.research?.materials?.[material] || 0;
  if (held < amount) return { ok: false, message: "Not enough " + material + "." };
  const project = magic.research.projects.find(p => p.school === school && !p.complete);
  if (!project) return { ok: false, message: "No open research for " + school + "." };
  magic.research.materials[material] -= amount;
  project.consumed[material] = (project.consumed[material] || 0) + amount;
  project.progress += amount * (material === "school-essence" ? 3 : 1);
  if (project.progress >= 12 && (project.consumed["mana-crystal"] || 0) >= 2) project.complete = true;
  return { ok: true, message: project.complete ? "Research complete." : "Research advanced.", project };
}
