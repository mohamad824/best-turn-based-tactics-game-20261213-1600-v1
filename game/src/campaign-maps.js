// campaign-maps.js — three hand-built causeway battles that end: rout each wave, draft a relic, push on.
export const RELIC_POOL = [
  { id: "swift-boots", icon: "🥾", name: "Swift Boots", desc: "Every hero gains +1 movement, every turn." },
  { id: "wide-lantern", icon: "🏮", name: "Wide Lantern", desc: "Keeper aura reaches 1 hex farther and grants +18% hit." },
  { id: "piercing-harpoon", icon: "🪝", name: "Piercing Harpoon", desc: "Harpoon shots pierce: +3 damage and pull 2 hexes." },
  { id: "ember-heart", icon: "🔥", name: "Ember Heart", desc: "Burning foes take +3 damage; vent eruptions +4." },
  { id: "tide-charm", icon: "🐚", name: "Tide Charm", desc: "Heroes ignore shallow-water slow and evasion penalty." },
  { id: "wardens-oath", icon: "🛡️", name: "Warden's Oath", desc: "All heroes +6 max HP and heal 8 now." },
];
export const WAVES = [
  {
    title: "Wave 1 — First Tide",
    objective: "Rout the tide-wraiths",
    rows: [
      "~~..r..#..~",
      "~..r...r..~",
      "..^..v...r.",
      ".r...##....",
      "....v..^..~",
      "..r....r...",
      "~...#...v..",
      "~~..r..^..~",
    ],
    heroes: [["keeper", 1, 3], ["harpooner", 1, 5], ["alchemist", 2, 4], ["runner", 2, 2]],
    enemies: [["crawler", 8, 2], ["archer", 9, 4], ["crawler", 8, 5], ["brute", 9, 3], ["archer", 10, 6]],
  },
  {
    title: "Wave 2 — The Broken Arch",
    objective: "Rout the tide-wraiths",
    rows: [
      "~..r..#..r~",
      "..^...#....",
      ".r..v.#.r..",
      "....#..v...",
      "..v.#...^..",
      ".r...#..r..",
      "...^..#....",
      "~~.r..#v..~",
    ],
    heroes: [["keeper", 1, 4], ["harpooner", 0, 2], ["alchemist", 2, 5], ["runner", 2, 3]],
    enemies: [["brute", 8, 3], ["archer", 9, 1], ["crawler", 7, 5], ["archer", 10, 5], ["crawler", 9, 6], ["brute", 10, 3]],
  },
  {
    title: "Wave 3 — Emberline",
    objective: "Hold the emberline — rout the final tide",
    rows: [
      "~~r..v..r~~",
      "..^..#..^..",
      ".r.v...v.r.",
      "...##.##...",
      "..v.....v..",
      ".r..^v^..r.",
      "....#.#....",
      "~~..r.r..~~",
    ],
    heroes: [["keeper", 3, 6], ["harpooner", 2, 7], ["alchemist", 7, 6], ["runner", 4, 5]],
    enemies: [["brute", 4, 1], ["archer", 2, 1], ["archer", 8, 1], ["crawler", 2, 3], ["crawler", 8, 3], ["brute", 5, 2], ["archer", 6, 0]],
  },
];
export const HERO_NAMES = { keeper: "Sella", harpooner: "Bram", alchemist: "Pippa", runner: "Nox" };
