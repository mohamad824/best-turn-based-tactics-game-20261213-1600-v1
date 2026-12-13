// abilities-combo.js — abilities that combine: pulls into vents, marks, splash, ignitions, auras.
import { hexDistance, hexNeighbours, keyOf } from "./hex-grid.js";
import { terrainIdAt } from "./terrain-cover.js";
import { unitAt } from "./movement-range.js";
export function applyDamage(state, target, amount, sourceName, events) {
  let remaining = amount;
  if (target.shield > 0) {
    const absorbed = Math.min(target.shield, remaining);
    target.shield -= absorbed;
    remaining -= absorbed;
    if (absorbed > 0) events.push({ type: "shield", unit: target, amount: absorbed });
  }
  target.hp -= remaining;
  target.flash = 1;
  events.push({ type: "damage", unit: target, amount: remaining, sourceName });
  if (target.hp <= 0 && target.alive) {
    target.hp = 0;
    target.alive = false;
    events.push({ type: "death", unit: target });
    if (target.classId === "crawler") {
      events.push({ type: "explode", unit: target });
      for (const n of hexNeighbours(target)) {
        const victim = unitAt(state.units, n.q, n.r);
        if (victim && victim.alive) applyDamage(state, victim, 6, "Crawler explosion", events);
      }
    }
    if (target.side === "hero") state.stats.heroesDown++;
  }
  return remaining;
}
export function pullUnit(state, target, toward, steps, events) {
  for (let i = 0; i < steps; i++) {
    const options = hexNeighbours(target)
      .filter((n) => terrainIdAt(state.grid, n.q, n.r) !== "arch" && !unitAt(state.units, n.q, n.r))
      .sort((a, b) => hexDistance(a, toward) - hexDistance(b, toward));
    if (!options.length || hexDistance(options[0], toward) >= hexDistance(target, toward)) break;
    target.q = options[0].q; target.r = options[0].r;
    events.push({ type: "pull", unit: target });
    const terrain = terrainIdAt(state.grid, target.q, target.r);
    if (terrain === "vent") {
      events.push({ type: "log", text: "<b>" + target.name + "</b> dragged onto an <span class='hurt'>ember vent</span>!" });
      applyDamage(state, target, 4, "Ember vent", events);
    }
    if (terrain === "water") events.push({ type: "log", text: "<b>" + target.name + "</b> splashes into shallow water — exposed!" });
  }
}
export function igniteVent(state, ventHex, events) {
  const bonus = state.relics.includes("ember-heart") ? 4 : 0;
  events.push({ type: "eruption", hex: ventHex });
  const onVent = unitAt(state.units, ventHex.q, ventHex.r);
  if (onVent) applyDamage(state, onVent, 10 + bonus, "Vent eruption", events);
  for (const n of hexNeighbours(ventHex)) {
    const victim = unitAt(state.units, n.q, n.r);
    if (victim && victim.alive) {
      applyDamage(state, victim, 8 + bonus, "Vent eruption", events);
      victim.statuses.burning = 2;
    }
  }
}
export function splashBurn(state, center, amount, events) {
  for (const n of [{ q: center.q, r: center.r }, ...hexNeighbours(center)]) {
    const victim = unitAt(state.units, n.q, n.r);
    if (victim && victim.alive && victim.side === "enemy") {
      if (n.q !== center.q || n.r !== center.r) applyDamage(state, victim, amount, "Ember splash", events);
      victim.statuses.burning = 2;
    }
  }
}
export function knockBack(state, target, awayFrom, events) {
  const options = hexNeighbours(target)
    .filter((n) => terrainIdAt(state.grid, n.q, n.r) !== "arch" && !unitAt(state.units, n.q, n.r))
    .sort((a, b) => hexDistance(b, awayFrom) - hexDistance(a, awayFrom));
  if (options.length && hexDistance(options[0], awayFrom) > hexDistance(target, awayFrom)) {
    target.q = options[0].q; target.r = options[0].r;
    events.push({ type: "pull", unit: target });
  }
}
export function tickStatuses(state, events) {
  for (const u of state.units) {
    if (!u.alive) continue;
    if (terrainIdAt(state.grid, u.q, u.r) === "vent") {
      events.push({ type: "log", text: "<b>" + u.name + "</b> stands on an ember vent — <span class='hurt'>3 burn</span>." });
      applyDamage(state, u, 3, "Ember vent", events);
    }
    if (u.alive && u.statuses.burning) {
      const burn = 3 + (state.relics.includes("ember-heart") && u.side === "enemy" ? 3 : 0);
      events.push({ type: "log", text: "<b>" + u.name + "</b> burns for <span class='hurt'>" + burn + "</span>." });
      applyDamage(state, u, burn, "Burning", events);
      u.statuses.burning--;
      if (u.statuses.burning <= 0) delete u.statuses.burning;
    }
  }
}
export function statusIcons(unit) {
  const icons = [];
  if (unit.statuses.burning) icons.push("🔥");
  if (unit.statuses.marked) icons.push("◎");
  if (unit.statuses.rooted) icons.push("⚓");
  if (unit.statuses.evasive) icons.push("💨");
  if (unit.shield > 0) icons.push("🛡" + unit.shield);
  return icons;
}
export { keyOf };
