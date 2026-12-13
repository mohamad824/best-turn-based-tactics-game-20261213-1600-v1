// movement-range.js — Dijkstra movement over terrain costs, with the path preview the player sees.
import { hexNeighbours, keyOf } from "./hex-grid.js";
import { terrainAt } from "./terrain-cover.js";
export function unitAt(units, q, r) {
  return units.find((u) => u.alive && u.q === q && u.r === r) || null;
}
export function movementRange(grid, units, unit, relics) {
  const tideCharm = relics && relics.includes("tide-charm");
  const startKey = keyOf(unit.q, unit.r);
  const cost = new Map([[startKey, 0]]);
  const parent = new Map();
  const queue = [{ q: unit.q, r: unit.r, c: 0 }];
  while (queue.length) {
    queue.sort((a, b) => a.c - b.c);
    const cur = queue.shift();
    if (cur.c > cost.get(keyOf(cur.q, cur.r))) continue;
    for (const n of hexNeighbours(cur)) {
      const terrain = terrainAt(grid, n.q, n.r);
      let step = terrain.moveCost;
      if (step === Infinity) continue;
      if (tideCharm && grid.get(keyOf(n.q, n.r)) === "water") step = 1;
      const blocker = unitAt(units, n.q, n.r);
      if (blocker && blocker.side !== unit.side) continue; // cannot pass through foes
      const next = cur.c + step;
      if (next > unit.moveLeft) continue;
      const k = keyOf(n.q, n.r);
      if (cost.has(k) && cost.get(k) <= next) continue;
      cost.set(k, next);
      parent.set(k, keyOf(cur.q, cur.r));
      queue.push({ q: n.q, r: n.r, c: next });
    }
  }
  const reachable = new Map();
  for (const [k, c] of cost) {
    const [q, r] = k.split(",").map(Number);
    if (unitAt(units, q, r) && k !== startKey) continue; // may pass allies, not stop on them
    reachable.set(k, { q, r, cost: c });
  }
  return { reachable, parent };
}
export function pathTo(parent, fromKey, toKey) {
  const path = [];
  let cur = toKey;
  while (cur && cur !== fromKey) {
    const [q, r] = cur.split(",").map(Number);
    path.unshift({ q, r });
    cur = parent.get(cur);
  }
  const [fq, fr] = fromKey.split(",").map(Number);
  path.unshift({ q: fq, r: fr });
  return path;
}
export function hexesInRange(center, range) {
  const out = [];
  for (let q = center.q - range; q <= center.q + range; q++) {
    for (let r = center.r - range; r <= center.r + range; r++) {
      const dq = q - center.q, dr = r - center.r;
      if ((Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2 <= range) out.push({ q, r });
    }
  }
  return out;
}
