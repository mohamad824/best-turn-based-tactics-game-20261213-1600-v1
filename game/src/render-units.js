// render-units.js — hand-drawn canvas figures: every class reads by silhouette alone, heroes warm, wraiths coral.
import { hexToPixel } from "./hex-grid.js";
import { classDef } from "./unit-classes.js";
import { statusIcons } from "./abilities-combo.js";
function shadow(ctx, x, y, w) {
  ctx.fillStyle = "rgba(3,6,16,0.5)";
  ctx.beginPath(); ctx.ellipse(x, y + 24, w, 8, 0, 0, Math.PI * 2); ctx.fill();
}
function cloak(ctx, x, y, color, trim, facing, wide) {
  const w = wide || 17;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - w, y + 24);
  ctx.quadraticCurveTo(x - w - 3, y - 6, x - 7, y - 18);
  ctx.lineTo(x + 7, y - 18);
  ctx.quadraticCurveTo(x + w + 3, y - 6, x + w, y + 24);
  ctx.quadraticCurveTo(x, y + 17, x - w, y + 24);
  ctx.fill();
  ctx.strokeStyle = trim; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x - w + 2, y + 22); ctx.quadraticCurveTo(x, y + 15, x + w - 2, y + 22); ctx.stroke();
  ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + facing * 4, y - 14); ctx.lineTo(x + facing * 8, y + 20); ctx.stroke();
}
function head(ctx, x, y, skin, hood) {
  ctx.fillStyle = hood;
  ctx.beginPath(); ctx.arc(x, y - 24, 11, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(x, y - 21, 8, 0, Math.PI * 2); ctx.fill();
}
function drawKeeper(ctx, u, x, y, t) {
  const glow = ctx.createRadialGradient(x + 20, y - 16, 2, x + 20, y - 16, 58);
  glow.addColorStop(0, "rgba(255,210,120,0.85)"); glow.addColorStop(1, "rgba(255,170,60,0)");
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x + 20, y - 16, 58, 0, Math.PI * 2); ctx.fill();
  cloak(ctx, x, y, "#8a4d16", "#ffd27d", 1, 18);
  head(ctx, x, y, "#f2c99a", "#5e3410");
  ctx.strokeStyle = "#3a2a12"; ctx.lineWidth = 3.4; // lantern staff
  ctx.beginPath(); ctx.moveTo(x + 13, y + 22); ctx.lineTo(x + 20, y - 30); ctx.stroke();
  ctx.fillStyle = "#3a2a12"; ctx.fillRect(x + 13, y - 30, 14, 18);
  const flicker = 0.85 + Math.sin(t / 180) * 0.15;
  ctx.fillStyle = "rgba(255,224,150," + flicker + ")"; ctx.fillRect(x + 15.5, y - 27, 9, 12);
  ctx.fillStyle = "#ffd27d"; ctx.beginPath(); ctx.arc(x, y - 34, 4, 0, Math.PI * 2); ctx.fill();
}
function drawHarpooner(ctx, u, x, y) {
  cloak(ctx, x, y, "#14555c", "#7fe3d4", 1, 16);
  head(ctx, x, y, "#d9a06b", "#0d3a40");
  ctx.strokeStyle = "#e8e2d2"; ctx.lineWidth = 3.2; // long harpoon, diagonal
  ctx.beginPath(); ctx.moveTo(x - 20, y + 16); ctx.lineTo(x + 27, y - 26); ctx.stroke();
  ctx.fillStyle = "#cfd8e8";
  ctx.beginPath(); ctx.moveTo(x + 27, y - 26); ctx.lineTo(x + 17, y - 25); ctx.lineTo(x + 24, y - 16); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(230,220,190,0.8)"; ctx.lineWidth = 1.6; // rope coil
  ctx.beginPath(); ctx.arc(x - 13, y + 8, 7, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(x - 13, y + 8, 4, 0, Math.PI * 2); ctx.stroke();
}
function drawAlchemist(ctx, u, x, y, t) {
  cloak(ctx, x, y, "#6e2a10", "#ff8a4e", 1, 17);
  head(ctx, x, y, "#f2c99a", "#471a08");
  ctx.fillStyle = "#2e1a0c"; ctx.fillRect(x - 12, y - 40, 24, 5); // wide hat brim
  ctx.fillRect(x - 7, y - 52, 14, 13);
  ctx.strokeStyle = "#ffcf9a"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x + 17, y - 6, 8, 0, Math.PI * 2); ctx.stroke(); // flask
  ctx.fillStyle = "rgba(255,120,50,0.9)";
  ctx.beginPath(); ctx.arc(x + 17, y - 3 + Math.sin(t / 240) * 1.2, 5.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffd27d";
  ctx.beginPath(); ctx.arc(x - 16, y + 4, 4.6, 0, Math.PI * 2); ctx.fill(); // belt vial
  ctx.fillStyle = "#7fe3d4";
  ctx.beginPath(); ctx.arc(x - 16, y + 13, 4, 0, Math.PI * 2); ctx.fill();
}
function drawRunner(ctx, u, x, y) {
  cloak(ctx, x, y, "#1d3f7a", "#8fd0ff", 1, 14);
  head(ctx, x + 3, y, "#c98a5a", "#122a52");
  ctx.fillStyle = "#8fd0ff"; // scarf streaming
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 18); ctx.quadraticCurveTo(x - 30, y - 24, x - 34, y - 8);
  ctx.quadraticCurveTo(x - 20, y - 10, x - 5, y - 8); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#e8f4ff"; ctx.lineWidth = 3.4; // curved tide blade
  ctx.beginPath(); ctx.moveTo(x + 10, y + 2); ctx.quadraticCurveTo(x + 28, y - 4, x + 30, y - 20); ctx.stroke();
}
function drawBrute(ctx, u, x, y) {
  ctx.fillStyle = "#571c1c";
  ctx.beginPath(); ctx.ellipse(x, y + 2, 25, 27, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#ff6b57"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(x, y + 2, 25, 27, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  for (const side of [-1, 1]) { // crab claws
    ctx.fillStyle = "#8a2a22";
    ctx.beginPath(); ctx.ellipse(x + side * 27, y + 8, 11, 15, side * 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#d64541";
    ctx.beginPath(); ctx.moveTo(x + side * 27, y - 8); ctx.lineTo(x + side * 38, y - 20); ctx.lineTo(x + side * 33, y - 4); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#2a0d0d"; ctx.beginPath(); ctx.arc(x, y - 22, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffb03a";
  ctx.beginPath(); ctx.arc(x - 4.5, y - 23, 2.4, 0, Math.PI * 2); ctx.arc(x + 4.5, y - 23, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#e8d9b0"; ctx.lineWidth = 3; // tusks
  ctx.beginPath(); ctx.moveTo(x - 8, y - 14); ctx.quadraticCurveTo(x - 13, y - 4, x - 9, y + 1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, y - 14); ctx.quadraticCurveTo(x + 13, y - 4, x + 9, y + 1); ctx.stroke();
}
function drawArcher(ctx, u, x, y) {
  cloak(ctx, x, y, "#4a2438", "#ff9d7d", -1, 15);
  head(ctx, x, y, "#b8c4d8", "#2e1424");
  ctx.fillStyle = "#ff9d7d"; // mist hood plume
  ctx.beginPath(); ctx.moveTo(x, y - 34); ctx.quadraticCurveTo(x + 16, y - 30, x + 14, y - 16);
  ctx.quadraticCurveTo(x + 6, y - 22, x, y - 24); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#e8d9b0"; ctx.lineWidth = 3.4; // great bow
  ctx.beginPath(); ctx.arc(x - 19, y - 6, 24, -1.25, 1.25); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 1.4;
  const top = { x: x - 19 + 24 * Math.cos(-1.25), y: y - 6 + 24 * Math.sin(-1.25) };
  const bot = { x: x - 19 + 24 * Math.cos(1.25), y: y - 6 + 24 * Math.sin(1.25) };
  ctx.beginPath(); ctx.moveTo(top.x, top.y); ctx.lineTo(x - 4, y - 6); ctx.lineTo(bot.x, bot.y); ctx.stroke();
  ctx.strokeStyle = "#ffd9a0"; ctx.lineWidth = 2.4; // nocked arrow
  ctx.beginPath(); ctx.moveTo(x - 4, y - 6); ctx.lineTo(x - 30, y - 6); ctx.stroke();
}
function drawCrawler(ctx, u, x, y, t) {
  ctx.strokeStyle = "#3a1c08"; ctx.lineWidth = 3.6; ctx.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    for (const side of [-1, 1]) {
      const hipY = y - 2 + i * 7;
      const kneeX = x + side * 24, kneeY = hipY - 12 + Math.sin(t / 300 + i) * 2;
      ctx.beginPath(); ctx.moveTo(x + side * 10, hipY); ctx.lineTo(kneeX, kneeY); ctx.lineTo(kneeX + side * 6, y + 24); ctx.stroke();
    }
  }
  const pulse = 0.8 + Math.sin(t / 200) * 0.2;
  const glow = ctx.createRadialGradient(x, y + 4, 2, x, y + 4, 30);
  glow.addColorStop(0, "rgba(255,160,60," + 0.9 * pulse + ")"); glow.addColorStop(1, "rgba(230,90,40,0)");
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y + 4, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#5c3410";
  ctx.beginPath(); ctx.ellipse(x, y + 6, 17, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#ffb03a"; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.ellipse(x, y + 6, 17, 14, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  ctx.fillStyle = "#fff0c0";
  ctx.beginPath(); ctx.arc(x - 5, y - 6, 2.6, 0, Math.PI * 2); ctx.arc(x + 5, y - 6, 2.6, 0, Math.PI * 2); ctx.fill();
}
const PAINTERS = {
  keeper: drawKeeper, harpooner: drawHarpooner, alchemist: drawAlchemist, runner: drawRunner,
  brute: drawBrute, archer: drawArcher, crawler: drawCrawler,
};
export function drawUnit(ctx, state, unit, t) {
  const p = hexToPixel(unit.q, unit.r);
  const x = unit.drawX !== null && unit.drawX !== undefined ? unit.drawX : p.x;
  const bob = Math.sin(t / 620 + unit.q * 1.3 + unit.r) * 1.6;
  const y = (unit.drawY !== null && unit.drawY !== undefined ? unit.drawY : p.y) + bob;
  ctx.save();
  if (unit.acted && unit.side === "hero") ctx.globalAlpha = 0.55;
  shadow(ctx, x, y, unit.classId === "brute" ? 30 : 21);
  // side ring: amber heroes, coral wraiths — readable at thumbnail size
  ctx.strokeStyle = unit.side === "hero" ? "rgba(255,205,110,0.95)" : "rgba(255,107,87,0.95)";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(x, y + 24, 20, 7.5, 0, 0, Math.PI * 2); ctx.stroke();
  PAINTERS[unit.classId](ctx, unit, x, y, t);
  if (unit.flash > 0) {
    ctx.globalAlpha = unit.flash * 0.75;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.ellipse(x, y - 4, 22, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  // HP bar + numbers
  const w = 46, frac = Math.max(0, unit.hp / unit.maxHp);
  ctx.fillStyle = "rgba(6,10,22,0.85)"; ctx.fillRect(x - w / 2 - 1, y + 30, w + 2, 9);
  ctx.fillStyle = unit.side === "hero" ? "#57c96b" : "#ff6b57";
  ctx.fillRect(x - w / 2, y + 31.5, w * frac, 6);
  if (unit.shield > 0) { ctx.fillStyle = "#8fd0ff"; ctx.fillRect(x - w / 2, y + 28, Math.min(w, unit.shield * 4), 3); }
  ctx.font = "bold 13px Georgia"; ctx.textAlign = "center";
  ctx.lineWidth = 3.4; ctx.strokeStyle = "rgba(6,8,18,0.92)";
  const label = unit.hp + "/" + unit.maxHp;
  ctx.strokeText(label, x, y + 52);
  ctx.fillStyle = "#ffffff"; ctx.fillText(label, x, y + 52);
  const icons = statusIcons(unit);
  if (icons.length) {
    ctx.font = "16px Georgia";
    const text = icons.join(" ");
    ctx.strokeText(text, x, y - 46);
    ctx.fillStyle = "#ffffff"; ctx.fillText(text, x, y - 46);
  }
  if (state.selectedId === unit.id || state.targetId === unit.id) {
    ctx.strokeStyle = state.selectedId === unit.id ? "#ffd27d" : "#ff6b57";
    ctx.lineWidth = 3.4;
    ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.arc(x, y - 4, 36, t / 700, t / 700 + Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = "bold 17px Georgia";
    const name = unit.side === "hero" ? unit.name + " · " + classDef(unit).name : unit.name;
    const tw = ctx.measureText(name).width + 18;
    ctx.fillStyle = "rgba(10,14,30,0.92)";
    const tagY = state.targetId === unit.id ? y - 104 : y - 82;
    ctx.beginPath(); ctx.roundRect(x - tw / 2, tagY, tw, 24, 7); ctx.fill();
    ctx.strokeStyle = state.selectedId === unit.id ? "#ffd27d" : "#ff6b57"; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = "#fff3da"; ctx.fillText(name, x, tagY + 17);
  }
}
export function drawAllUnits(ctx, state, t) {
  const sorted = state.units.filter((u) => u.alive).slice().sort((a, b) => a.r - b.r || a.q - b.q);
  for (const unit of sorted) drawUnit(ctx, state, unit, t);
}
