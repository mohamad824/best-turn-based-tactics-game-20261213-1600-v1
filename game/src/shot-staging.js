// shot-staging.js — deterministic mid-battle tableaux for screenshots: cover, forecast, enemy, victory.
import { telegraphTargets } from "./enemy-ai.js";
import { showBanner } from "./hud-panels.js";
function place(state, classId, q, r, hp, statuses) {
  const unit = state.units.find((u) => u.classId === classId && u.alive);
  if (!unit) return null;
  unit.q = q; unit.r = r;
  if (hp) unit.hp = hp;
  if (statuses) Object.assign(unit.statuses, statuses);
  return unit;
}
function placeSecond(state, classId, q, r, hp) {
  const unit = state.units.filter((u) => u.classId === classId)[1];
  if (unit) { unit.q = q; unit.r = r; unit.hp = hp; }
  return unit;
}
export function stageShot(shot, ctx) {
  const { state, log, els } = ctx;
  if (shot === "forecast") setupForecast(ctx);
  else if (shot === "enemy") setupEnemy(ctx);
  else if (shot === "victory") setupVictory(ctx);
  else setupCover(ctx);
  void els; void log;
}
function setupCover(ctx) {
  const { state, log } = ctx;
  ctx.setupWave(1);
  state.turn = 3;
  place(state, "keeper", 4, 5, 21); place(state, "harpooner", 5, 3, 24);
  place(state, "alchemist", 3, 5, 17); place(state, "runner", 5, 5, 19);
  const brute = place(state, "brute", 6, 3, 19, { marked: true });
  place(state, "archer", 8, 2, 13); place(state, "crawler", 7, 4, 9, { burning: 2 });
  placeSecond(state, "archer", 8, 5, 18);
  placeSecond(state, "brute", 9, 3, 34);
  placeSecond(state, "crawler", 7, 6, 15);
  state.units.find((u) => u.classId === "runner").acted = true;
  log.lines = [];
  log.add("⚗️ <b>Pippa</b> Ember Flask hits <b>Vent Crawler 1</b> for <span class='hurt'>7</span> — burning 🔥");
  log.add("🏮 <b>Sella</b> Reveal marks <b>Husk Brute 1</b> ◎ — +3 damage taken.");
  log.add("🌊 <b>Nox</b> Tide Blade hits <b>Mist Archer 1</b> for <span class='hurt'>9</span> <b>CRIT!</b>");
  log.add("🏹 <b>Mist Archer 2</b> strikes <b>Sella</b> — <span class='hurt'>MISS</span> (reed cover)");
  ctx.selectHero(state.units.find((u) => u.classId === "harpooner"));
  ctx.aimAt(brute);
  ctx.hint("<b>Bram</b> aims his harpoon — forecast says <b>hit, then pull the brute off the causeway</b>. Click again to strike.");
}
function setupForecast(ctx) {
  const { state, log } = ctx;
  ctx.setupWave(0);
  state.turn = 3;
  place(state, "keeper", 6, 4, 23); place(state, "harpooner", 7, 4, 24);
  place(state, "alchemist", 4, 5, 18); place(state, "runner", 5, 3, 20);
  const archer = place(state, "archer", 4, 7, 11, { marked: true, burning: 1 });
  place(state, "brute", 8, 3, 27); place(state, "crawler", 7, 2, 9);
  placeSecond(state, "archer", 9, 5, 15);
  placeSecond(state, "crawler", 8, 5, 12);
  log.lines = [];
  log.add("🏮 <b>Sella</b> Reveal marks <b>Mist Archer 1</b> ◎ in the reeds.");
  log.add("⚗️ <b>Pippa</b> Ember Flask sets her <span class='hurt'>burning 🔥</span>.");
  log.add("🪝 <b>Bram</b> climbs the lantern perch — <b>+1 range, +10% hit</b>.");
  ctx.selectHero(state.units.find((u) => u.classId === "harpooner"));
  ctx.aimAt(archer);
  ctx.hint("Reed cover fights the perch and the lantern aura — <b>every modifier is listed before you commit</b>.");
}
function setupEnemy(ctx) {
  const { state, log, els } = ctx;
  ctx.setupWave(1);
  state.turn = 4;
  place(state, "keeper", 3, 4, 16); place(state, "harpooner", 5, 3, 18);
  place(state, "alchemist", 2, 5, 14); place(state, "runner", 4, 6, 12);
  place(state, "brute", 7, 3, 24); place(state, "archer", 8, 2, 13); place(state, "crawler", 6, 5, 10);
  placeSecond(state, "archer", 8, 5, 18);
  placeSecond(state, "brute", 9, 4, 30);
  placeSecond(state, "crawler", 7, 6, 15);
  state.phase = "enemy";
  state.selectedId = state.units.find((u) => u.classId === "harpooner").id;
  state.targetId = state.units.find((u) => u.classId === "archer").id;
  state.telegraphs = telegraphTargets(state);
  showBanner(els["phase-banner"], "ENEMY PHASE", false);
  ctx.floatText(state.units.find((u) => u.classId === "harpooner"), "-7", "#ff9d8a", true);
  ctx.floatText(state.units.find((u) => u.classId === "keeper"), "MISS — reed cover", "#b9c8e8", false);
  log.lines = [];
  log.add("🌑 <b>Enemy phase</b> — red dashes telegraph archer shots.");
  log.add("🏹 <b>Mist Archer 1</b> strikes <b>Bram</b> for <span class='hurt'>7</span>.");
  log.add("🏹 <b>Mist Archer 2</b> strikes <b>Sella</b> — <span class='hurt'>MISS</span> (reed cover −20%)");
  log.add("🦀 <b>Husk Brute 1</b> advances through the shallows…");
  ctx.hint("Enemy phase: <b>telegraphs show who gets shot</b> — cover and positioning decide who survives it.");
  ctx.refreshOverlays();
  ctx.refreshHud();
}
function setupVictory(ctx) {
  const { state, log } = ctx;
  ctx.setupWave(1);
  state.turn = 6;
  state.stats.damageDealt = 148;
  place(state, "keeper", 5, 3, 21); place(state, "harpooner", 6, 4, 19);
  place(state, "alchemist", 4, 5, 17); place(state, "runner", 7, 3, 22);
  for (const enemy of state.units.filter((u) => u.side === "enemy")) { enemy.alive = false; enemy.hp = 0; }
  log.lines = [];
  log.add("🪝 <b>Bram</b> Harpoon hits <b>Husk Brute 2</b> for <span class='hurt'>11</span> <b>CRIT!</b>");
  log.add("🔥 <b>Pippa</b> ignites the vent — the last wraith dissolves into embers.");
  ctx.selectHero(state.units.find((u) => u.classId === "keeper"));
  ctx.showVictory();
  state.over = true;
  ctx.hint("Wave routed with all four wardens standing — <b>draft a relic</b> and push to the emberline.");
  ctx.refreshHud();
}
