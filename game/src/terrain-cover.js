// terrain-cover.js — the six causeway terrains and the tactical rule each one carries.
export const TERRAIN = {
  stone: { name: "Causeway stone", moveCost: 1, evasion: 0, defense: 0, sight: "open", blurb: "Firm footing. No modifier." },
  water: { name: "Shallow water", moveCost: 2, evasion: -15, defense: 0, sight: "open", blurb: "Slow wading, −15% evasion." },
  reed:  { name: "Reed cover", moveCost: 2, evasion: 20, defense: 1, sight: "partial", blurb: "+20% evasion, +1 defense." },
  perch: { name: "Lantern perch", moveCost: 1, evasion: 5, defense: 0, sight: "open", blurb: "High ground: +1 range, +10% hit." },
  vent:  { name: "Ember vent", moveCost: 1, evasion: 0, defense: 0, sight: "open", blurb: "Burns for 3 at turn start. Ignitable!" },
  arch:  { name: "Broken arch", moveCost: Infinity, evasion: 0, defense: 0, sight: "blocked", blurb: "Impassable. Blocks line of sight." },
};
const CHAR_TO_TERRAIN = { ".": "stone", "~": "water", "r": "reed", "^": "perch", "v": "vent", "#": "arch" };
export function parseTerrainRows(rows) {
  const grid = new Map();
  rows.forEach((row, r) => {
    [...row].forEach((ch, q) => grid.set(q + "," + r, CHAR_TO_TERRAIN[ch] || "stone"));
  });
  return grid;
}
export function terrainAt(grid, q, r) { return TERRAIN[grid.get(q + "," + r) || "stone"]; }
export function terrainIdAt(grid, q, r) { return grid.get(q + "," + r) || "stone"; }
export function isPassable(grid, q, r) { return terrainAt(grid, q, r).moveCost !== Infinity; }
export function legendEntries() {
  return [
    ["stone", "#5d6f8e"], ["water", "#1d5f7a"], ["reed", "#3f7d4e"],
    ["perch", "#c98f3d"], ["vent", "#d6542e"], ["arch", "#3a3f52"],
  ].map(([id, swatch]) => ({ id, swatch, ...TERRAIN[id] }));
}
