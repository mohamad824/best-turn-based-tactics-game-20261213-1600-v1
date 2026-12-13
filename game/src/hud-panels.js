// hud-panels.js — turn-order strip, objective, forecast card, unit card, legend: the readable frame.
import { classDef } from "./unit-classes.js";
import { initiativeOrder, livingCount } from "./turn-order.js";
import { legendEntries, terrainAt } from "./terrain-cover.js";
import { statusIcons } from "./abilities-combo.js";
export function renderTurnOrder(el, state) {
  const order = initiativeOrder(state.units);
  el.innerHTML = order.map((u) => {
    const def = classDef(u);
    const cls = ["turn-chip", u.side, u.id === state.selectedId ? "current" : "", u.acted ? "acted" : ""].join(" ");
    const frac = Math.round((u.hp / u.maxHp) * 100);
    return "<div class='" + cls + "' title='" + u.name + " — " + def.name + "'>" + def.icon
      + "<small>" + u.name.split(" ")[0] + "</small>"
      + "<span class='chip-hp'><i style='width:" + frac + "%'></i></span></div>";
  }).join("");
}
export function renderObjective(el, state) {
  el.innerHTML = "<div class='obj-title'>⚔ " + state.waveTitle + "</div>"
    + "<div class='obj-sub'>" + state.objective + " — <b>" + livingCount(state, "enemy") + " wraiths</b> left · Turn <b>" + state.turn + "</b></div>";
}
export function renderForecast(el, state) {
  const fc = state.forecast;
  if (!fc) {
    el.className = "panel";
    el.innerHTML = "<h3>DAMAGE FORECAST</h3><div class='fc-mods'>Select a hero, then aim at a wraith — hit %, damage, crit and counterattack appear here <b>before</b> you commit.</div>";
    return;
  }
  const { attacker, target, data, abilityName } = fc;
  const mods = data.mods.map((m) => "<div class='" + (m.good ? "good" : "bad") + "'>" + (m.good ? "▲ " : "▼ ") + m.text + "</div>").join("");
  const counter = data.counter
    ? "<div class='bad'>⚠ Counterattack: " + data.counter.damage[0] + "–" + data.counter.damage[1] + " dmg at " + data.counter.hit + "%</div>"
    : "<div class='good'>✓ No counterattack</div>";
  const kill = data.lethal ? "<div class='fc-kill'>☠ GUARANTEED KILL</div>"
    : data.maybeLethal ? "<div class='fc-kill'>☠ KILL POSSIBLE</div>" : "";
  el.className = "panel";
  el.innerHTML = "<h3>DAMAGE FORECAST — " + abilityName.toUpperCase() + "</h3>"
    + "<div class='fc-versus'>" + classDef(attacker).icon + " " + attacker.name + " <span class='vs'>—▶</span> " + classDef(target).icon + " " + target.name + " (" + target.hp + " HP)</div>"
    + "<div class='fc-big'>"
    + "<div class='fc-stat'><div class='num'>" + data.hit + "%</div><div class='lab'>HIT</div></div>"
    + "<div class='fc-stat'><div class='num coral'>" + data.dmgLo + "–" + data.dmgHi + "</div><div class='lab'>DAMAGE</div></div>"
    + "<div class='fc-stat'><div class='num teal'>" + data.crit + "%</div><div class='lab'>CRIT ×1.6</div></div>"
    + "</div>"
    + "<div class='fc-mods'>" + mods + counter + "</div>" + kill
    + "<div class='fc-confirm'>Click target again / Enter = strike · Esc = cancel</div>";
}
export function renderUnitCard(el, state) {
  const unit = state.units.find((u) => u.id === state.selectedId)
    || state.units.find((u) => u.id === state.targetId);
  el.className = "panel";
  if (!unit) {
    el.innerHTML = "<h3>SQUAD</h3><div class='uc-stats'>Sella 🏮 · Bram 🪝 · Pippa ⚗️ · Nox 🌊<br>Click a hero to give orders.</div>";
    return;
  }
  const def = classDef(unit);
  const terrain = terrainAt(state.grid, unit.q, unit.r);
  const icons = statusIcons(unit);
  el.innerHTML = "<h3>" + (unit.side === "hero" ? "HERO" : "TIDE-WRAITH") + "</h3>"
    + "<div class='uc-name'>" + def.icon + " " + unit.name + "</div>"
    + "<div class='uc-class'>" + def.name + " — on " + terrain.name + "</div>"
    + "<div class='hpbar" + (unit.side === "enemy" ? " enemy" : "") + "'><i style='width:" + Math.round(unit.hp / unit.maxHp * 100) + "%'></i></div>"
    + "<div class='uc-stats'>HP <b>" + unit.hp + "/" + unit.maxHp + "</b> · Move " + unit.moveLeft + "/" + def.move
    + " · Range " + def.range + " · Dmg " + def.damage[0] + "–" + def.damage[1]
    + (icons.length ? "<br>Status: " + icons.join(" ") : "")
    + "</div>";
}
export function renderLegend(el) {
  el.className = "panel";
  el.innerHTML = "<h3>TERRAIN</h3><div class='legend-grid'>"
    + legendEntries().map((e) => "<div title='" + e.blurb + "'><span class='sw' style='background:" + e.swatch + "'></span>"
      + e.name.replace("Causeway ", "").replace("Shallow ", "").replace("Lantern ", "").replace("Broken ", "")
      + "</div>").join("")
    + "</div>";
}
export function renderAbilityBar(el, state, onPick) {
  const unit = state.units.find((u) => u.id === state.selectedId && u.side === "hero");
  el.innerHTML = "";
  if (!unit) return;
  for (const ability of classDef(unit).abilities) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ability-btn" + (state.armedAbility === ability.id ? " armed" : "");
    btn.disabled = unit.acted || state.phase !== "hero";
    btn.innerHTML = "<b>" + ability.key + " · " + ability.name + "</b><small>" + ability.desc + "</small>";
    btn.addEventListener("click", () => onPick(ability.id));
    el.appendChild(btn);
  }
}
export function showBanner(el, text, heroPhase) {
  el.textContent = text;
  el.className = heroPhase ? "hero-phase" : "";
}
export function hideBanner(el) { el.className = "hidden"; }
