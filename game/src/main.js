// main.js — Emberline Tactics battle director: phases, orders, combat resolution, victory and relic draft.
import { SeededRng, seedFromUrl, shotModeFromUrl } from "./seeded-rng.js";
import { hexDistance, hexToPixel, keyOf } from "./hex-grid.js";
import { parseTerrainRows, terrainIdAt } from "./terrain-cover.js";
import { makeUnit, classDef } from "./unit-classes.js";
import { WAVES, RELIC_POOL, HERO_NAMES } from "./campaign-maps.js";
import { movementRange, pathTo, unitAt, hexesInRange } from "./movement-range.js";
import { canTarget, effectiveRange } from "./line-of-sight.js";
import { forecastAttack, rollAttack } from "./damage-forecast.js";
import { initiativeOrder, beginHeroPhase, allHeroesActed, checkBattleEnd, gradeFor, livingCount } from "./turn-order.js";
import { applyDamage, pullUnit, igniteVent, splashBurn, knockBack } from "./abilities-combo.js";
import { BattleLog, describeHit, describeDeath } from "./battle-log.js";
import { drawBoard, drawEmberParticles, drawFloatingTexts } from "./render-board.js";
import { drawAllUnits } from "./render-units.js";
import { renderTurnOrder, renderObjective, renderForecast, renderUnitCard, renderLegend, renderAbilityBar } from "./hud-panels.js";
import { attachInput, moveCursor } from "./input-orders.js";
import { SoundSynth } from "./sound-synth.js";
import { loadProgress, saveProgress, recordVictory } from "./save-progress.js";
import { runEnemyPhase } from "./enemy-phase.js";
import { stageShot } from "./shot-staging.js";

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const els = {};
for (const id of ["turn-order", "objective-panel", "forecast-panel", "unit-card", "ability-bar", "legend-panel", "battle-log", "hint-line", "phase-banner", "overlay"]) {
  els[id] = document.getElementById(id);
}
const shot = shotModeFromUrl();
const rng = new SeededRng(seedFromUrl() + (shot ? "-" + shot : ""));
const sound = new SoundSynth();
const progress = loadProgress();
const state = {
  grid: new Map(), units: [], wave: 0, waveTitle: "", objective: "", turn: 1, phase: "hero",
  selectedId: null, targetId: null, armedAbility: null, forecast: null,
  moveHexes: [], attackHexes: [], pathPreview: null, pathCost: 0, cursor: { q: 2, r: 3 },
  telegraphs: [], floating: [], relics: shot ? ["wide-lantern"] : (progress.relics || []),
  stats: { damageDealt: 0, heroesDown: 0 }, undoSnapshot: null, busy: false, over: false,
};
const log = new BattleLog(5);
let moveData = null;

function selectedUnit() { return state.units.find((u) => u.id === state.selectedId) || null; }
function floatText(unit, text, color, big) {
  const p = hexToPixel(unit.q, unit.r);
  state.floating.push({ x: p.x, y: p.y - 58, text, color, big: !!big, born: performance.now() });
  if (!shot) setTimeout(() => { state.floating = state.floating.filter((f) => f.text !== text || f.x !== p.x); }, 1600);
}
function drainEvents(events) {
  for (const ev of events) {
    if (ev.type === "log") log.add(ev.text);
    if (ev.type === "damage" && ev.amount > 0) {
      floatText(ev.unit, "-" + ev.amount, ev.unit.side === "hero" ? "#ff9d8a" : "#ffd27d", ev.amount >= 10);
      if (ev.unit.side === "enemy") state.stats.damageDealt += ev.amount;
    }
    if (ev.type === "death") log.add(describeDeath(ev.unit));
    if (ev.type === "explode") { log.add("💥 <b>Vent Crawler</b> explodes — 6 damage to neighbours!"); sound.eruption(); }
    if (ev.type === "eruption") sound.eruption();
  }
}
function setupWave(waveIndex) {
  const wave = WAVES[waveIndex];
  state.wave = waveIndex;
  state.waveTitle = wave.title;
  state.objective = wave.objective;
  state.grid = parseTerrainRows(wave.rows);
  state.units = [];
  wave.heroes.forEach(([classId, q, r], i) => state.units.push(makeUnit("hero-" + i, classId, "hero", q, r, HERO_NAMES[classId])));
  const enemyNames = { brute: "Husk Brute", archer: "Mist Archer", crawler: "Vent Crawler" };
  const counts = {};
  wave.enemies.forEach(([classId, q, r], i) => {
    counts[classId] = (counts[classId] || 0) + 1;
    state.units.push(makeUnit("enemy-" + i, classId, "enemy", q, r, enemyNames[classId] + " " + counts[classId]));
  });
  state.turn = 0;
  state.over = false;
  state.floating = [];
  state.telegraphs = [];
  beginHeroPhase(state);
  log.lines = [];
  log.add("🌅 <b>" + wave.title + "</b> — the tide-wraiths come with the dusk.");
  log.add("🏮 Sella's lantern aura: allies within 2 hexes gain <b>+12% hit</b>.");
  selectHero(state.units.find((u) => u.side === "hero"));
  refreshHud();
}
function armedDef(unit) {
  const abilities = classDef(unit).abilities;
  return abilities.find((a) => a.id === state.armedAbility) || abilities[0];
}
function refreshOverlays() {
  const unit = selectedUnit();
  state.moveHexes = [];
  state.attackHexes = [];
  moveData = null;
  if (!unit || unit.side !== "hero" || state.phase !== "hero" || unit.acted) return;
  if (!unit.moved && unit.moveLeft > 0) {
    moveData = movementRange(state.grid, state.units, unit, state.relics);
    state.moveHexes = [...moveData.reachable.values()].filter((h) => !(h.q === unit.q && h.r === unit.r));
  }
  const ability = armedDef(unit);
  if (ability.range > 0) {
    const range = effectiveRange(state.grid, unit, ability.range);
    state.attackHexes = hexesInRange(unit, range).filter((h) => h.q >= 0 && h.q < 11 && h.r >= 0 && h.r < 8
      && !(h.q === unit.q && h.r === unit.r));
  }
}
function hint(html) { els["hint-line"].innerHTML = html; }
function refreshHud() {
  renderTurnOrder(els["turn-order"], state);
  renderObjective(els["objective-panel"], state);
  renderForecast(els["forecast-panel"], state);
  renderUnitCard(els["unit-card"], state);
  renderAbilityBar(els["ability-bar"], state, pickAbility);
  log.renderInto(els["battle-log"]);
  document.getElementById("btn-end-turn").disabled = state.phase !== "hero" || state.busy || state.over;
  document.getElementById("btn-undo").disabled = !state.undoSnapshot || state.phase !== "hero";
  document.getElementById("btn-wait").disabled = !selectedUnit() || state.phase !== "hero";
}
function selectHero(unit) {
  if (!unit) return;
  state.selectedId = unit.id;
  state.targetId = null;
  state.forecast = null;
  state.armedAbility = classDef(unit).abilities[0].id;
  state.cursor = { q: unit.q, r: unit.r };
  refreshOverlays();
  hint("<b>" + unit.name + "</b> (" + classDef(unit).name + ") — amber hexes: move · coral hexes: " + armedDef(unit).name + " range. Aim at a wraith for the forecast.");
  refreshHud();
}
function pickAbility(abilityId) {
  const unit = selectedUnit();
  if (!unit || unit.acted || state.phase !== "hero") return;
  state.armedAbility = abilityId;
  state.forecast = null;
  const ability = armedDef(unit);
  sound.select();
  if (ability.range === 0) { executeSelfAbility(unit, ability); return; }
  refreshOverlays();
  hint("<b>" + ability.name + "</b> armed — " + ability.desc + ". Click a target in the coral hexes.");
  refreshHud();
}
function executeSelfAbility(unit, ability) {
  const events = [];
  if (ability.id === "dash") { unit.moveLeft += 3; unit.moved = false; log.add("🌊 <b>Nox</b> dashes — +3 movement!"); }
  if (ability.id === "brace") { unit.shield += 7; unit.statuses.evasive = 15; log.add("🪝 <b>Bram</b> braces behind his harpoon — shield 7."); }
  if (ability.id === "vanish") { unit.statuses.evasive = 30; log.add("💨 <b>Nox</b> vanishes into the mist — +30% evasion."); }
  if (ability.id === "ward-aura") {
    for (const ally of state.units.filter((u) => u.alive && u.side === "hero" && hexDistance(u, unit) <= 2)) ally.shield += 4;
    log.add("🏮 <b>Sella</b> raises the ward — nearby allies shielded 4.");
    sound.heal();
  }
  drainEvents(events);
  unit.acted = true;
  afterHeroAction(unit);
}
function aimAt(target) {
  const unit = selectedUnit();
  if (!unit || !target) return false;
  const ability = armedDef(unit);
  const check = canTarget(state.grid, unit, target, ability.range);
  if (!check.ok) { hint("⚠ " + check.reason + " — reposition or pick another target."); return false; }
  state.targetId = target.id;
  state.forecast = { attacker: unit, target, abilityName: ability.name, data: forecastAttack(state, unit, target, ability) };
  refreshHud();
  return true;
}
function executeAttack(unit, target, ability) {
  const data = forecastAttack(state, unit, target, ability);
  const result = rollAttack(rng, data);
  result.missReason = data.missReason;
  const events = [];
  if (result.hit) {
    applyDamage(state, target, result.damage, ability.name, events);
    if (ability.id === "lantern-blast" || ability.id === "reveal") target.statuses.marked = true;
    if (ability.id === "pin-shot") target.statuses.rooted = true;
    if (ability.id === "ember-flask") splashBurn(state, target, 3, events);
    if (ability.id === "volatile-mix") { splashBurn(state, target, 4, events); knockBack(state, target, unit, events); }
    if (ability.id === "harpoon") pullUnit(state, target, unit, state.relics.includes("piercing-harpoon") ? 2 : 1, events);
    if (ability.id === "drag-under") pullUnit(state, target, unit, 2, events);
    if (ability.id === "riptide" && target.alive) {
      const uq = unit.q, ur = unit.r;
      unit.q = target.q; unit.r = target.r; target.q = uq; target.r = ur;
      log.add("🌊 <b>Nox</b> riptides through — positions swapped!");
    }
    result.crit ? sound.crit() : sound.hit();
    if (result.crit) floatText(target, "CRIT!", "#ff6b57", true);
  } else {
    floatText(target, "MISS", "#b9c8e8", true);
    floatText(target, data.missReason, "#8fb4e8", false);
    sound.miss();
  }
  log.add(describeHit(unit, target, result, ability.name));
  drainEvents(events);
  // counterattack, exactly as forecast warned
  if (result.hit && target.alive && data.counter && unit.alive) {
    const counterEvents = [];
    if (rng.chance(data.counter.hit)) {
      const dmg = rng.int(data.counter.damage[0], data.counter.damage[1]);
      applyDamage(state, unit, dmg, "Counterattack", counterEvents);
      log.add("↩ <b>" + target.name + "</b> counterattacks for <span class='hurt'>" + dmg + "</span>.");
    } else {
      log.add("↩ <b>" + target.name + "</b> counterattacks — <span class='good'>misses!</span>");
      floatText(unit, "MISS", "#b9c8e8", false);
    }
    drainEvents(counterEvents);
  }
  unit.acted = true;
  state.forecast = null;
  state.targetId = null;
  afterHeroAction(unit);
}
function executeSupport(unit, target, ability) {
  const events = [];
  if (ability.id === "mend") {
    target.hp = Math.min(target.maxHp, target.hp + 9);
    floatText(target, "+9", "#9df0a8", true);
    log.add("🏮 <b>Sella</b> mends <b>" + target.name + "</b> for <span class='good'>9 HP</span>.");
    sound.heal();
  }
  if (ability.id === "smoke-reeds") {
    target.statuses.evasive = 25;
    log.add("⚗️ <b>Pippa</b> smokes the reeds around <b>" + target.name + "</b> — +25% evasion.");
  }
  drainEvents(events);
  unit.acted = true;
  afterHeroAction(unit);
}
function afterHeroAction(unit) {
  refreshOverlays();
  refreshHud();
  if (checkEnd()) return;
  if (allHeroesActed(state)) {
    hint("All wardens have acted — press <b>End turn</b> (Space) and brace for the tide.");
  } else {
    const next = state.units.find((u) => u.alive && u.side === "hero" && !u.acted && u.id !== unit.id);
    if (next) selectHero(next);
  }
  refreshHud();
}
function onClickHex(hex) {
  if (state.phase !== "hero" || state.busy || state.over) return;
  state.cursor = hex;
  const clicked = unitAt(state.units, hex.q, hex.r);
  const unit = selectedUnit();
  if (clicked && clicked.side === "hero" && unit && (armedDef(unit).id === "mend" || armedDef(unit).id === "smoke-reeds")
      && clicked.id !== unit.id && hexDistance(unit, clicked) <= armedDef(unit).range) {
    executeSupport(unit, clicked, armedDef(unit));
    return;
  }
  if (clicked && clicked.side === "hero" && !clicked.acted) { sound.select(); selectHero(clicked); return; }
  if (!unit || unit.acted) return;
  const ability = armedDef(unit);
  if (ability.id === "ignite-vent" && terrainIdAt(state.grid, hex.q, hex.r) === "vent"
      && hexDistance(unit, hex) <= ability.range) {
    const events = [];
    igniteVent(state, hex, events);
    log.add("🔥 <b>Pippa</b> ignites the ember vent — eruption!");
    drainEvents(events);
    unit.acted = true;
    afterHeroAction(unit);
    return;
  }
  if (clicked && clicked.side === "enemy") {
    if (state.forecast && state.forecast.target.id === clicked.id) executeAttack(unit, clicked, ability);
    else aimAt(clicked);
    return;
  }
  if (moveData && moveData.reachable.has(keyOf(hex.q, hex.r)) && !unit.moved) {
    state.undoSnapshot = { unitId: unit.id, q: unit.q, r: unit.r, moveLeft: unit.moveLeft };
    const cost = moveData.reachable.get(keyOf(hex.q, hex.r)).cost;
    unit.q = hex.q; unit.r = hex.r;
    unit.moveLeft -= cost;
    unit.moved = true;
    state.pathPreview = null;
    sound.step();
    log.add("👣 <b>" + unit.name + "</b> moves to " + terrainIdAt(state.grid, hex.q, hex.r) + " (cost " + cost + ").");
    refreshOverlays();
    hint("<b>" + unit.name + "</b> moved. Now aim " + armedDef(unit).name + " at a wraith, or Wait.");
    refreshHud();
  }
}
function onHoverHex(hex) {
  if (!hex || state.phase !== "hero") return;
  state.cursor = hex;
  const unit = selectedUnit();
  state.pathPreview = null;
  if (unit && moveData && moveData.reachable.has(keyOf(hex.q, hex.r)) && !unit.moved) {
    state.pathPreview = pathTo(moveData.parent, keyOf(unit.q, unit.r), keyOf(hex.q, hex.r));
    state.pathCost = moveData.reachable.get(keyOf(hex.q, hex.r)).cost;
  }
  const hovered = unitAt(state.units, hex.q, hex.r);
  if (unit && hovered && hovered.side === "enemy" && !unit.acted
      && (!state.forecast || state.forecast.target.id !== hovered.id)) aimAt(hovered);
}
function checkEnd() {
  const end = checkBattleEnd(state);
  if (!end || state.over) return !!end;
  state.over = true;
  state.phase = "over";
  if (end === "victory") showVictory();
  else showDefeat();
  refreshHud();
  return true;
}
function showVictory() {
  sound.victory();
  const grade = gradeFor(state);
  recordVictory(progress, grade);
  const lastWave = state.wave >= WAVES.length - 1;
  const draft = RELIC_POOL.filter((r) => !state.relics.includes(r.id)).slice(0, 3);
  els["overlay"].className = "";
  els["overlay"].innerHTML = "<div class='overlay-card'>"
    + "<h1>⚔ VICTORY ⚔</h1><h2>" + state.waveTitle + " routed — the lanterns still burn</h2>"
    + "<div class='grade-badge'>" + grade + "</div>"
    + "<div class='victory-stats'>"
    + "<div class='fc-stat'><div class='num'>" + state.turn + "</div><div class='lab'>TURNS</div></div>"
    + "<div class='fc-stat'><div class='num teal'>" + livingCount(state, "hero") + "/4</div><div class='lab'>WARDENS STANDING</div></div>"
    + "<div class='fc-stat'><div class='num coral'>" + state.stats.damageDealt + "</div><div class='lab'>DAMAGE DEALT</div></div>"
    + "</div>"
    + (lastWave
      ? "<h2>The emberline holds. The causeway is safe until tomorrow's dusk.</h2><button class='big-btn' id='btn-again'>Play again</button>"
      : "<h2>Choose a relic for " + WAVES[state.wave + 1].title + ":</h2><div class='relic-row'>"
        + draft.map((r) => "<button class='relic-card' data-relic='" + r.id + "'><div class='relic-icon'>" + r.icon + "</div>"
          + "<div class='relic-name'>" + r.name + "</div><div class='relic-desc'>" + r.desc + "</div></button>").join("")
        + "</div>")
    + "</div>";
  if (lastWave) {
    document.getElementById("btn-again").addEventListener("click", () => {
      state.relics = []; progress.relics = []; progress.wave = 0; saveProgress(progress);
      els["overlay"].className = "hidden"; setupWave(0);
    });
  } else {
    els["overlay"].querySelectorAll("[data-relic]").forEach((btn) => btn.addEventListener("click", () => {
      const relic = RELIC_POOL.find((r) => r.id === btn.dataset.relic);
      state.relics.push(relic.id);
      if (relic.id === "wardens-oath") for (const h of state.units.filter((u) => u.side === "hero")) { h.maxHp += 6; h.hp += 8; }
      progress.relics = state.relics; progress.wave = state.wave + 1; saveProgress(progress);
      els["overlay"].className = "hidden";
      setupWave(state.wave + 1);
      log.add(relic.icon + " Relic claimed: <b>" + relic.name + "</b> — " + relic.desc);
      refreshHud();
    }));
  }
}
function showDefeat() {
  sound.defeat();
  els["overlay"].className = "";
  els["overlay"].innerHTML = "<div class='overlay-card'><h1 style='color:#ff8f7d'>🌑 THE TIDE TAKES THE CAUSEWAY</h1>"
    + "<h2>All four wardens have fallen on turn " + state.turn + ". The lanterns go dark… this time.</h2>"
    + "<button class='big-btn' id='btn-retry'>Retry " + state.waveTitle + "</button></div>";
  document.getElementById("btn-retry").addEventListener("click", () => {
    els["overlay"].className = "hidden";
    state.stats = { damageDealt: 0, heroesDown: 0 };
    setupWave(state.wave);
  });
}
const battleCtx = {
  state, log, rng, sound, els, shot,
  setupWave, selectHero, aimAt, hint, floatText, drainEvents,
  refreshHud, refreshOverlays, checkEnd, showVictory,
};
function enemyPhase() { runEnemyPhase(battleCtx); }
function onKey(key) {
  if (state.over) return;
  const unit = selectedUnit();
  if (key === " " || key === "spacebar") { enemyPhase(); return; }
  if (key === "escape") { state.forecast = null; state.targetId = null; refreshHud(); return; }
  if (key === "tab") {
    const heroes = state.units.filter((u) => u.alive && u.side === "hero" && !u.acted);
    if (heroes.length) {
      const idx = heroes.findIndex((u) => u.id === state.selectedId);
      selectHero(heroes[(idx + 1) % heroes.length]);
    }
    return;
  }
  if (["1", "2", "3", "4"].includes(key) && unit) {
    const ability = classDef(unit).abilities[Number(key) - 1];
    if (ability) pickAbility(ability.id);
    return;
  }
  if (key === "enter") { onClickHex(state.cursor); return; }
  state.cursor = moveCursor(state.cursor, key);
  onHoverHex(state.cursor);
}
document.getElementById("btn-end-turn").addEventListener("click", enemyPhase);
document.getElementById("btn-wait").addEventListener("click", () => {
  const unit = selectedUnit();
  if (unit && state.phase === "hero") { unit.acted = true; log.add("⏳ <b>" + unit.name + "</b> waits, lantern raised."); afterHeroAction(unit); }
});
document.getElementById("btn-undo").addEventListener("click", () => {
  const snap = state.undoSnapshot;
  if (!snap) return;
  const unit = state.units.find((u) => u.id === snap.unitId);
  unit.q = snap.q; unit.r = snap.r; unit.moveLeft = snap.moveLeft; unit.moved = false;
  state.undoSnapshot = null;
  selectHero(unit);
});
document.getElementById("btn-sound").addEventListener("click", (ev) => {
  sound.muted = !sound.muted;
  ev.target.textContent = sound.muted ? "Sound: off" : "Sound: on";
});
attachInput(canvas, { onHover: onHoverHex, onClick: onClickHex, onKey });
renderLegend(els["legend-panel"]);

if (shot) stageShot(shot, battleCtx);
else setupWave(Math.min(progress.wave || 0, WAVES.length - 1));

function frame(now) {
  const t = shot ? 4200 : now;
  ctx.save();
  if (!shot && state.floating.some((f) => f.big && performance.now() - f.born < 220)) {
    ctx.translate((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5);
  }
  drawBoard(ctx, state, t);
  drawAllUnits(ctx, state, t);
  drawEmberParticles(ctx, 920, 612, t, "embers-" + state.wave);
  drawFloatingTexts(ctx, state);
  ctx.restore();
  for (const u of state.units) if (u.flash > 0) u.flash = Math.max(0, u.flash - 0.04);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
