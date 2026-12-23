// Approved Vael River course. Noxhaven is not on the main channel.

export const VAEL_RIVER = Object.freeze({
  id: "vael-river",
  name: "Vael River",
  source: { region: "highreach", description: "western slopes of Highreach" },
  mouth: { region: "southern-sea", description: "southern sea west of Noxhaven harbor" },
  noxhavenOnMainChannel: false,
  course: [
    { id: "highreach-source", region: "highreach", role: "source" },
    { id: "vaeldorn", region: "vaeldorn", role: "basin-capital" },
    { id: "thorntributary", region: "thornwald", role: "tributary" },
    { id: "eastfeed", region: "vaeldorn", role: "tributary" },
    { id: "sunspire", region: "velthara", role: "through-velthara" },
    { id: "marrowfen-delta", region: "marrowfen", role: "delta" },
    { id: "southern-sea", region: "southern-sea", role: "mouth" }
  ]
});

export const VAEL_NAVIGABLE = Object.freeze([
  { from: "vaeldorn", to: "riverfen", mode: "river", access: "local-boat" },
  { from: "riverfen", to: "stillwater", mode: "river", access: "licensed-river-pass" }
]);

export function riverRoute(from, to) {
  return VAEL_NAVIGABLE.find(edge => edge.from === from && edge.to === to) || null;
}

export function validateVaelRiver() {
  const roles = VAEL_RIVER.course.map(stop => stop.role);
  if (VAEL_RIVER.course[0].region !== "highreach") throw new Error("source");
  if (!roles.includes("basin-capital") || VAEL_RIVER.course.find(s => s.role === "basin-capital").region !== "vaeldorn") throw new Error("basin");
  if (!VAEL_RIVER.course.some(s => s.id === "thorntributary")) throw new Error("thorntributary");
  if (!VAEL_RIVER.course.some(s => s.id === "eastfeed")) throw new Error("eastfeed");
  if (!VAEL_RIVER.course.some(s => s.region === "velthara")) throw new Error("velthara");
  if (!VAEL_RIVER.course.some(s => s.role === "delta" && s.region === "marrowfen")) throw new Error("delta");
  if (VAEL_RIVER.noxhavenOnMainChannel) throw new Error("noxhaven on channel");
  if (VAEL_RIVER.mouth.region !== "southern-sea") throw new Error("mouth");
  return true;
}
