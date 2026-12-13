// turn-order.js — initiative strip: who acts, who has acted, and the phase machine.
import { classDef } from "./unit-classes.js";
export function initiativeOrder(units) {
  return units.filter((u) => u.alive)
    .slice()
    .sort((a, b) => classDef(b).speed - classDef(a).speed || a.id.localeCompare(b.id));
}
export function beginHeroPhase(state) {
  state.phase = "hero";
  state.turn++;
  for (const u of state.units) {
    if (!u.alive) continue;
    u.acted = false;
    u.moved = false;
    u.moveLeft = classDef(u).move + (u.side === "hero" && state.relics.includes("swift-boots") ? 1 : 0);
    if (u.statuses.rooted) { u.moveLeft = 0; delete u.statuses.rooted; }
    if (u.side === "hero") delete u.statuses.evasive;
  }
}
export function allHeroesActed(state) {
  return state.units.filter((u) => u.alive && u.side === "hero").every((u) => u.acted);
}
export function livingCount(state, side) {
  return state.units.filter((u) => u.alive && u.side === side).length;
}
export function checkBattleEnd(state) {
  if (livingCount(state, "enemy") === 0) return "victory";
  if (livingCount(state, "hero") === 0) return "defeat";
  return null;
}
export function gradeFor(state) {
  const heroesUp = livingCount(state, "hero");
  const score = heroesUp * 30 - state.turn * 4 - state.stats.heroesDown * 25 + 60;
  if (score >= 150) return "S";
  if (score >= 115) return "A";
  if (score >= 80) return "B";
  return "C";
}
