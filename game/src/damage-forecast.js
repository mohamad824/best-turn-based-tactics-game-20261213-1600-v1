// damage-forecast.js — the honest preview before you commit: hit %, damage, crit, counter, and WHY.
import { hexDistance } from "./hex-grid.js";
import { terrainAt, terrainIdAt } from "./terrain-cover.js";
import { classDef } from "./unit-classes.js";
import { lineOfSight, flankBonus } from "./line-of-sight.js";
export function forecastAttack(state, attacker, target, ability) {
  const def = classDef(attacker);
  const mods = [];
  let hit = def.accuracy;
  const targetTerrain = terrainAt(state.grid, target.q, target.r);
  const attackerTerrainId = terrainIdAt(state.grid, attacker.q, attacker.r);
  const targetTerrainId = terrainIdAt(state.grid, target.q, target.r);
  if (targetTerrain.evasion !== 0) {
    hit -= targetTerrain.evasion;
    mods.push({ text: targetTerrain.name + " " + (targetTerrain.evasion > 0 ? "−" : "+") + Math.abs(targetTerrain.evasion) + "% hit", good: targetTerrain.evasion < 0 });
  }
  if (attackerTerrainId === "perch") { hit += 10; mods.push({ text: "High perch +10% hit, +1 range", good: true }); }
  const los = lineOfSight(state.grid, attacker, target);
  if (los.reedCrossings > 0) { hit -= 10 * los.reedCrossings; mods.push({ text: "Shot through reeds −" + 10 * los.reedCrossings + "%", good: false }); }
  const aura = lanternAuraBonus(state, attacker);
  if (aura > 0) { hit += aura; mods.push({ text: "Lantern aura +" + aura + "% hit", good: true }); }
  const flank = flankBonus(attacker, target, state.units);
  if (flank.flanked) { hit += 15; mods.push({ text: "Flanked +15% hit", good: true }); }
  if (target.statuses.evasive) { hit -= target.statuses.evasive; mods.push({ text: "Target evasive −" + target.statuses.evasive + "%", good: false }); }
  if (target.statuses.marked) mods.push({ text: "Marked: +3 damage taken", good: true });
  hit = Math.max(5, Math.min(100, hit));
  let [dmgLo, dmgHi] = def.damage;
  if (ability && ability.id === "tide-blade" && flank.flanked) { dmgLo += 4; dmgHi += 4; mods.push({ text: "Backstab +4 damage", good: true }); }
  if (ability && ability.id === "drag-under" && targetTerrainId === "water") { dmgLo += 4; dmgHi += 4; mods.push({ text: "Dragged under water +4", good: true }); }
  if (ability && ability.id === "harpoon" && state.relics.includes("piercing-harpoon")) { dmgLo += 3; dmgHi += 3; }
  if (target.statuses.marked) { dmgLo += 3; dmgHi += 3; }
  const defense = targetTerrain.defense + (target.shield > 0 ? 0 : 0);
  if (defense > 0) mods.push({ text: targetTerrain.name + " −" + defense + " damage", good: false });
  dmgLo = Math.max(1, dmgLo - defense);
  dmgHi = Math.max(dmgLo, dmgHi - defense);
  const crit = def.crit + (flank.flanked ? 10 : 0);
  const targetDef = classDef(target);
  const dist = hexDistance(attacker, target);
  const counter = target.alive && dist <= targetDef.range && !target.statuses.rooted
    ? { damage: targetDef.damage, hit: Math.max(5, targetDef.accuracy - 10) }
    : null;
  return {
    hit, dmgLo, dmgHi, crit, mods, counter,
    lethal: dmgLo >= target.hp + target.shield,
    maybeLethal: dmgHi >= target.hp + target.shield,
    missReason: missReasonFor(mods, targetTerrain),
  };
}
export function lanternAuraBonus(state, unit) {
  if (unit.side !== "hero") return 0;
  const keeper = state.units.find((u) => u.alive && u.classId === "keeper");
  if (!keeper || keeper.id === unit.id) return 0;
  const radius = state.relics.includes("wide-lantern") ? 3 : 2;
  if (hexDistance(keeper, unit) > radius) return 0;
  return state.relics.includes("wide-lantern") ? 18 : 12;
}
export function missReasonFor(mods, targetTerrain) {
  const bad = mods.filter((m) => !m.good);
  if (bad.length) return bad[0].text.split(" −")[0].toLowerCase();
  return targetTerrain.name.toLowerCase();
}
export function rollAttack(rng, forecast) {
  if (!rng.chance(forecast.hit)) return { hit: false, crit: false, damage: 0 };
  const crit = rng.chance(forecast.crit);
  let damage = rng.int(forecast.dmgLo, forecast.dmgHi);
  if (crit) damage = Math.round(damage * 1.6);
  return { hit: true, crit, damage };
}
