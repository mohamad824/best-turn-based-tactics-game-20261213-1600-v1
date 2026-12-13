// line-of-sight.js — broken arches block shots entirely; reed beds soften them.
import { hexLine, hexDistance } from "./hex-grid.js";
import { terrainIdAt } from "./terrain-cover.js";
export function lineOfSight(grid, from, to) {
  const line = hexLine(from, to);
  let reedCrossings = 0;
  for (let i = 1; i < line.length - 1; i++) {
    const id = terrainIdAt(grid, line[i].q, line[i].r);
    if (id === "arch") return { clear: false, blockedBy: "Broken arch blocks the shot", reedCrossings };
    if (id === "reed") reedCrossings++;
  }
  return { clear: true, blockedBy: null, reedCrossings };
}
export function effectiveRange(grid, unit, baseRange) {
  const onPerch = terrainIdAt(grid, unit.q, unit.r) === "perch";
  return baseRange + (onPerch && baseRange > 1 ? 1 : 0);
}
export function canTarget(grid, attacker, target, baseRange) {
  const dist = hexDistance(attacker, target);
  if (dist > effectiveRange(grid, attacker, baseRange)) return { ok: false, reason: "Out of range" };
  if (dist > 1) {
    const los = lineOfSight(grid, attacker, target);
    if (!los.clear) return { ok: false, reason: los.blockedBy };
  }
  return { ok: true, reason: null };
}
export function flankBonus(attacker, target, units) {
  // A foe pinned by an ally on the opposite side is flanked: +15% hit, runner backstab.
  const dq = Math.sign(target.q - attacker.q), dr = Math.sign(target.r - attacker.r);
  const opposite = units.some((u) => u.alive && u.side === attacker.side && u.id !== attacker.id
    && u.q === target.q + dq && u.r === target.r + dr);
  const adjacentAlly = units.some((u) => u.alive && u.side === attacker.side && u.id !== attacker.id
    && hexDistance(u, target) === 1);
  return { flanked: opposite, supported: adjacentAlly };
}
