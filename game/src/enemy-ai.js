// enemy-ai.js — tide-wraith brains: brutes advance, archers kite into cover, crawlers rush to explode.
import { hexDistance, keyOf } from "./hex-grid.js";
import { terrainAt, terrainIdAt } from "./terrain-cover.js";
import { classDef } from "./unit-classes.js";
import { movementRange } from "./movement-range.js";
import { forecastAttack } from "./damage-forecast.js";
import { canTarget } from "./line-of-sight.js";
export function planEnemyAction(state, enemy) {
  const heroes = state.units.filter((u) => u.alive && u.side === "hero");
  if (!heroes.length) return { moveTo: null, target: null };
  const def = classDef(enemy);
  const { reachable } = movementRange(state.grid, state.units, enemy, state.relics);
  const spots = [...reachable.values()];
  let best = null;
  for (const spot of spots) {
    const ghost = { ...enemy, q: spot.q, r: spot.r };
    const terrain = terrainAt(state.grid, spot.q, spot.r);
    let score = terrain.evasion * 0.25 + terrain.defense * 4;
    if (terrainIdAt(state.grid, spot.q, spot.r) === "vent") score -= 26; // wraiths avoid vents too
    if (terrainIdAt(state.grid, spot.q, spot.r) === "perch" && def.range > 1) score += 14;
    const nearest = Math.min(...heroes.map((h) => hexDistance(ghost, h)));
    if (enemy.classId === "archer") {
      score += nearest >= 3 ? 10 : -16 * (3 - nearest);
      // Archers fear Nox most: ending beside the Tide Runner invites a backstab,
      // so they pay real score to keep two hexes of water between them and her.
      const runner = heroes.find((h) => h.classId === "runner");
      if (runner) {
        const runnerDist = hexDistance(ghost, runner);
        if (runnerDist <= 1) score -= 42;
        else if (runnerDist === 2) score -= 14;
      }
      if (terrainIdAt(state.grid, spot.q, spot.r) === "reed") score += 12; // shoot from cover
    } else score -= nearest * 7; // melee wraiths close the distance
    // Nobody sane stands next to a burning crawler that is about to explode.
    const doomedCrawler = state.units.some((u) => u.alive && u.id !== enemy.id
      && u.classId === "crawler" && u.hp <= 6 && hexDistance(ghost, u) === 1);
    if (doomedCrawler) score -= 20;
    if (enemy.classId === "crawler") {
      const adjacentHeroes = heroes.filter((h) => hexDistance(ghost, h) === 1).length;
      score += adjacentHeroes * 16; // dying among heroes is the plan
    }
    let target = null, targetScore = -Infinity;
    for (const hero of heroes) {
      if (!canTarget(state.grid, ghost, hero, def.range).ok) continue;
      const fc = forecastAttack(state, ghost, hero, null);
      const expected = (fc.hit / 100) * ((fc.dmgLo + fc.dmgHi) / 2);
      let value = expected * 10;
      if (fc.maybeLethal) value += 60;
      if (hero.classId === "keeper") value += 12; // kill the lantern first
      if (hero.hp <= 8) value += 18;
      if (value > targetScore) { targetScore = value; target = hero; }
    }
    if (target) score += targetScore;
    score -= spot.cost * 0.4;
    if (!best || score > best.score) best = { score, moveTo: spot, target };
  }
  return { moveTo: best && (best.moveTo.q !== enemy.q || best.moveTo.r !== enemy.r) ? best.moveTo : null, target: best ? best.target : null };
}
export function telegraphTargets(state) {
  // What the player sees during the enemy phase: who is about to be shot, from where.
  const lines = [];
  for (const enemy of state.units.filter((u) => u.alive && u.side === "enemy" && classDef(u).range > 1)) {
    const plan = planEnemyAction(state, enemy);
    if (plan.target) lines.push({ from: plan.moveTo || enemy, to: plan.target, enemy });
  }
  return lines;
}
export { keyOf };
