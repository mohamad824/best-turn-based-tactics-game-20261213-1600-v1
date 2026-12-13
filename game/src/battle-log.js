// battle-log.js — the running story of the fight, newest last, always explaining why.
export class BattleLog {
  constructor(limit) { this.lines = []; this.limit = limit || 7; }
  add(html) {
    this.lines.push(html);
    if (this.lines.length > this.limit) this.lines.shift();
  }
  renderInto(el) {
    el.innerHTML = "<h3>BATTLE LOG</h3>" + this.lines.map((l) => "<div class='log-line'>" + l + "</div>").join("");
  }
}
export function describeHit(attacker, target, result, abilityName) {
  if (!result.hit) return "<b>" + attacker.name + "</b> " + abilityName + " — <span class='hurt'>MISS</span> (" + result.missReason + ")";
  const crit = result.crit ? " <b>CRIT!</b>" : "";
  return "<b>" + attacker.name + "</b> " + abilityName + " hits <b>" + target.name + "</b> for <span class='hurt'>" + result.damage + "</span>" + crit;
}
export function describeDeath(unit) {
  return unit.side === "enemy"
    ? "<b>" + unit.name + "</b> dissolves into embers. <span class='good'>Routed!</span>"
    : "<b>" + unit.name + "</b> has fallen on the causeway…";
}
