// enemy-phase.js — the wraiths take their turn in the open: telegraph, advance, strike, burn, hand back.
import { classDef } from "./unit-classes.js";
import { canTarget } from "./line-of-sight.js";
import { forecastAttack, rollAttack } from "./damage-forecast.js";
import { initiativeOrder, beginHeroPhase } from "./turn-order.js";
import { planEnemyAction, telegraphTargets } from "./enemy-ai.js";
import { applyDamage, tickStatuses } from "./abilities-combo.js";
import { describeHit } from "./battle-log.js";
import { showBanner, hideBanner } from "./hud-panels.js";
export function runEnemyPhase(ctx) {
  const { state, log, rng, sound, els } = ctx;
  if (state.phase !== "hero" || state.over) return;
  state.phase = "enemy";
  state.forecast = null;
  state.moveHexes = []; state.attackHexes = []; state.pathPreview = null;
  state.telegraphs = telegraphTargets(state);
  showBanner(els["phase-banner"], "ENEMY PHASE", false);
  log.add("🌑 <b>Enemy phase</b> — the tide-wraiths move. Red dashes telegraph archer shots.");
  ctx.refreshHud();
  const queue = initiativeOrder(state.units).filter((u) => u.side === "enemy");
  state.busy = true;
  const step = () => {
    const enemy = queue.shift();
    if (!enemy || ctx.checkEnd()) { finishEnemyPhase(ctx); return; }
    if (enemy.alive) {
      const plan = planEnemyAction(state, enemy);
      if (plan.moveTo) { enemy.q = plan.moveTo.q; enemy.r = plan.moveTo.r; sound.step(); }
      state.telegraphs = telegraphTargets(state);
      if (plan.target && plan.target.alive && canTarget(state.grid, enemy, plan.target, classDef(enemy).range).ok) {
        const data = forecastAttack(state, enemy, plan.target, null);
        const result = rollAttack(rng, data);
        result.missReason = data.missReason;
        const events = [];
        if (result.hit) { applyDamage(state, plan.target, result.damage, classDef(enemy).name, events); sound.hit(); }
        else {
          ctx.floatText(plan.target, "MISS", "#b9c8e8", true);
          ctx.floatText(plan.target, data.missReason, "#8fb4e8", false);
          sound.miss();
        }
        log.add(describeHit(enemy, plan.target, result, "strikes"));
        ctx.drainEvents(events);
      } else {
        log.add("👁 <b>" + enemy.name + "</b> advances through the shallows.");
      }
      enemy.acted = true;
      ctx.refreshHud();
    }
    if (ctx.checkEnd()) { finishEnemyPhase(ctx); return; }
    setTimeout(step, ctx.shot ? 0 : 720);
  };
  setTimeout(step, ctx.shot ? 0 : 900);
}
export function finishEnemyPhase(ctx) {
  const { state, log, els } = ctx;
  state.busy = false;
  state.telegraphs = [];
  if (state.over) { hideBanner(els["phase-banner"]); ctx.refreshHud(); return; }
  const events = [];
  tickStatuses(state, events);
  ctx.drainEvents(events);
  if (ctx.checkEnd()) { hideBanner(els["phase-banner"]); ctx.refreshHud(); return; }
  beginHeroPhase(state);
  showBanner(els["phase-banner"], "WARDENS' TURN", true);
  setTimeout(() => hideBanner(els["phase-banner"]), 1100);
  log.add("🌅 <b>Turn " + state.turn + "</b> — wardens, hold the emberline!");
  const first = state.units.find((u) => u.alive && u.side === "hero");
  if (first) ctx.selectHero(first);
  ctx.refreshHud();
}
