// unit-classes.js — four lantern-warden heroes and three tide-wraith foes, distinct silhouettes and jobs.
export const HERO_CLASSES = {
  keeper: {
    name: "Lantern Keeper", icon: "🏮", hp: 26, move: 4, range: 2, damage: [4, 7], accuracy: 85, crit: 5, speed: 6,
    color: "#ffb84e", cloak: "#8a4d16",
    abilities: [
      { id: "lantern-blast", name: "Lantern Blast", key: "1", range: 3, desc: "Amber bolt, marks the target" },
      { id: "mend", name: "Mend", key: "2", range: 3, desc: "Heal an ally for 9" },
      { id: "ward-aura", name: "Ward Aura", key: "3", range: 0, desc: "Allies near you: +12% hit, shield 4" },
      { id: "reveal", name: "Reveal", key: "4", range: 4, desc: "Mark a foe: +3 damage taken" },
    ],
    blurb: "Support heart of the squad. Her aura makes everyone else hit harder.",
  },
  harpooner: {
    name: "Harpooner", icon: "🪝", hp: 24, move: 4, range: 4, damage: [6, 10], accuracy: 80, crit: 12, speed: 7,
    color: "#7fe3d4", cloak: "#14555c",
    abilities: [
      { id: "harpoon", name: "Harpoon", key: "1", range: 4, desc: "Long shot, pulls foe 1 hex closer" },
      { id: "drag-under", name: "Drag Under", key: "2", range: 3, desc: "Pull 2 hexes; +4 dmg in water" },
      { id: "brace", name: "Brace", key: "3", range: 0, desc: "Shield 7, +15% evasion" },
      { id: "pin-shot", name: "Pin Shot", key: "4", range: 4, desc: "Damage and root the target" },
    ],
    blurb: "Drags wraiths off perches and into vents, water and kill-zones.",
  },
  alchemist: {
    name: "Ember Alchemist", icon: "⚗️", hp: 21, move: 4, range: 3, damage: [5, 8], accuracy: 82, crit: 10, speed: 5,
    color: "#ff8a4e", cloak: "#6e2a10",
    abilities: [
      { id: "ember-flask", name: "Ember Flask", key: "1", range: 3, desc: "Splash: burns target + neighbours" },
      { id: "ignite-vent", name: "Ignite Vent", key: "2", range: 4, desc: "Erupt a vent: 8 dmg around it" },
      { id: "smoke-reeds", name: "Smoke Reeds", key: "3", range: 3, desc: "Ally gains +25% evasion" },
      { id: "volatile-mix", name: "Volatile Mix", key: "4", range: 3, desc: "Big boom, knocks foes back" },
    ],
    blurb: "Turns the causeway itself into a weapon: vents, splash, fire.",
  },
  runner: {
    name: "Tide Runner", icon: "🌊", hp: 22, move: 6, range: 1, damage: [7, 11], accuracy: 88, crit: 18, speed: 9,
    color: "#8fd0ff", cloak: "#1d3f7a",
    abilities: [
      { id: "tide-blade", name: "Tide Blade", key: "1", range: 1, desc: "+4 damage from behind / flank" },
      { id: "dash", name: "Dash", key: "2", range: 0, desc: "+3 movement this turn" },
      { id: "vanish", name: "Vanish", key: "3", range: 0, desc: "+30% evasion until next turn" },
      { id: "riptide", name: "Riptide", key: "4", range: 1, desc: "Strike and swap places" },
    ],
    blurb: "Fastest feet on the causeway. Appears behind archers, then gone.",
  },
};
export const ENEMY_CLASSES = {
  brute: {
    name: "Husk Brute", icon: "🦀", hp: 34, move: 3, range: 1, damage: [8, 12], accuracy: 72, crit: 8, speed: 3,
    color: "#ff6b57", cloak: "#571c1c", blurb: "Slow, huge, hits like a falling arch.",
  },
  archer: {
    name: "Mist Archer", icon: "🏹", hp: 18, move: 4, range: 4, damage: [5, 8], accuracy: 78, crit: 10, speed: 6,
    color: "#ff9d7d", cloak: "#4a2438", blurb: "Shoots from reed cover, kites away from blades.",
  },
  crawler: {
    name: "Vent Crawler", icon: "🕷️", hp: 15, move: 5, range: 1, damage: [4, 7], accuracy: 80, crit: 6, speed: 8,
    color: "#ffb03a", cloak: "#5c3410", blurb: "Fast — and explodes for 6 when it dies. Kill it at range!",
  },
};
export function makeUnit(id, classId, side, q, r, displayName) {
  const def = side === "hero" ? HERO_CLASSES[classId] : ENEMY_CLASSES[classId];
  return {
    id, classId, side, q, r, name: displayName || def.name,
    hp: def.hp, maxHp: def.hp, moveLeft: def.move, acted: false, moved: false,
    statuses: {}, shield: 0, facing: side === "hero" ? 1 : -1, alive: true,
    drawX: null, drawY: null, flash: 0,
  };
}
export function classDef(unit) {
  return unit.side === "hero" ? HERO_CLASSES[unit.classId] : ENEMY_CLASSES[unit.classId];
}
