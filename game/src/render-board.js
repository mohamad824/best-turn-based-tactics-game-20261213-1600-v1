// render-board.js — painterly dusk causeway: indigo water, stone hexes, reeds, vents, lantern light.
import { COLS, ROWS, HEX_SIZE, hexToPixel, hexCorners, keyOf } from "./hex-grid.js";
import { terrainIdAt } from "./terrain-cover.js";
import { SeededRng } from "./seeded-rng.js";
const TERRAIN_FILL = {
  stone: ["#66779b", "#4c5d80"], water: ["#1e6d8c", "#144d6e"], reed: ["#4d8a58", "#356544"],
  perch: ["#a8793a", "#7d5a26"], vent: ["#7a3a28", "#55261a"], arch: ["#454b63", "#2e3347"],
};
export function drawBackdrop(ctx, w, h, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "#24355f"); grad.addColorStop(0.45, "#16294d"); grad.addColorStop(1, "#0c1a36");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
  // dusk sun low on the water
  const sun = ctx.createRadialGradient(w * 0.78, 58, 4, w * 0.78, 58, 190);
  sun.addColorStop(0, "rgba(255,190,100,0.95)"); sun.addColorStop(0.25, "rgba(255,150,70,0.45)"); sun.addColorStop(1, "rgba(255,140,60,0)");
  ctx.fillStyle = sun; ctx.fillRect(0, 0, w, 280);
  ctx.fillStyle = "#ffd9a0"; ctx.beginPath(); ctx.arc(w * 0.78, 58, 26, 0, Math.PI * 2); ctx.fill();
  // distant broken skyline
  ctx.fillStyle = "rgba(10,16,36,0.62)";
  const rng = new SeededRng("skyline");
  let x = -10;
  while (x < w) {
    const bw = rng.range(34, 84), bh = rng.range(22, 74);
    ctx.fillRect(x, 92 - bh, bw, bh);
    if (rng.next() > 0.5) ctx.fillRect(x + bw * 0.3, 92 - bh - 16, 7, 16); // spire
    x += bw + rng.range(4, 22);
  }
  // water ripples + sun glitter
  ctx.strokeStyle = "rgba(140,210,230,0.20)"; ctx.lineWidth = 1.6;
  const rip = new SeededRng("ripples");
  for (let i = 0; i < 90; i++) {
    const rx = rip.range(0, w), ry = rip.range(96, h - 8), len = rip.range(14, 52);
    const wob = Math.sin(t / 900 + i) * 3;
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.quadraticCurveTo(rx + len / 2, ry + wob, rx + len, ry); ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,190,110,0.5)";
  const glit = new SeededRng("glitter");
  for (let i = 0; i < 46; i++) {
    const gx = w * 0.78 + glit.range(-70, 70), gy = glit.range(96, h - 20);
    ctx.fillRect(gx, gy, glit.range(8, 30), 2);
  }
}
function hexPath(ctx, cx, cy, size) {
  const pts = hexCorners(cx, cy, size);
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
}
export function drawTerrainHex(ctx, state, q, r, t) {
  const { x, y } = hexToPixel(q, r);
  const id = terrainIdAt(state.grid, q, r);
  const [top, bottom] = TERRAIN_FILL[id];
  const grad = ctx.createLinearGradient(x, y - HEX_SIZE, x, y + HEX_SIZE);
  grad.addColorStop(0, top); grad.addColorStop(1, bottom);
  hexPath(ctx, x, y + 5, HEX_SIZE - 1.5);
  ctx.fillStyle = "rgba(4,8,20,0.55)"; ctx.fill(); // drop shadow on the water
  hexPath(ctx, x, y, HEX_SIZE - 1.5);
  ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = "rgba(220,235,255,0.34)"; ctx.lineWidth = 1.4; ctx.stroke();
  const rng = new SeededRng("hex-" + q + "-" + r + "-" + id);
  ctx.save();
  hexPath(ctx, x, y, HEX_SIZE - 2); ctx.clip();
  if (id === "stone") {
    ctx.strokeStyle = "rgba(20,30,55,0.4)"; ctx.lineWidth = 1.3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(x + rng.range(-26, 26), y + rng.range(-24, 24));
      ctx.lineTo(x + rng.range(-26, 26), y + rng.range(-24, 24));
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,225,170,0.13)";
    ctx.beginPath(); ctx.ellipse(x - 8, y - 12, 20, 8, -0.4, 0, Math.PI * 2); ctx.fill();
  } else if (id === "water") {
    ctx.strokeStyle = "rgba(170,230,245,0.55)"; ctx.lineWidth = 1.8;
    for (let i = 0; i < 3; i++) {
      const wy = y - 14 + i * 13, wob = Math.sin(t / 700 + q + i * 2) * 2.5;
      ctx.beginPath(); ctx.moveTo(x - 22, wy);
      ctx.quadraticCurveTo(x - 8, wy + wob - 3, x + 4, wy);
      ctx.quadraticCurveTo(x + 14, wy - wob + 3, x + 23, wy);
      ctx.stroke();
    }
  } else if (id === "reed") {
    for (let i = 0; i < 11; i++) {
      const bx = x + rng.range(-24, 24), bh = rng.range(20, 38);
      ctx.strokeStyle = i % 3 ? "#2e5c3a" : "#6fae5e"; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(bx, y + 18);
      ctx.quadraticCurveTo(bx + rng.range(-5, 5), y + 18 - bh * 0.6, bx + rng.range(-8, 8), y + 18 - bh);
      ctx.stroke();
      ctx.fillStyle = "#c9a45c";
      ctx.beginPath(); ctx.ellipse(bx, y + 16 - bh, 2.6, 5, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else if (id === "perch") {
    ctx.fillStyle = "#5e451f";
    ctx.fillRect(x - 15, y + 8, 30, 9);
    ctx.fillRect(x - 11, y - 2, 22, 9);
    ctx.fillRect(x - 7, y - 12, 14, 9);
    const glow = ctx.createRadialGradient(x, y - 24, 2, x, y - 24, 34);
    glow.addColorStop(0, "rgba(255,205,110,0.95)"); glow.addColorStop(1, "rgba(255,170,60,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y - 24, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#3a2a12"; ctx.fillRect(x - 5, y - 32, 10, 14);
    ctx.fillStyle = "#ffd98f"; ctx.fillRect(x - 3.4, y - 29.5, 6.8, 9);
  } else if (id === "vent") {
    const pulse = 0.75 + Math.sin(t / 320 + q * 2 + r) * 0.25;
    const glow = ctx.createRadialGradient(x, y + 4, 2, x, y + 4, 30);
    glow.addColorStop(0, "rgba(255,150,60," + 0.95 * pulse + ")");
    glow.addColorStop(0.55, "rgba(230,80,35," + 0.55 * pulse + ")");
    glow.addColorStop(1, "rgba(200,60,30,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y + 4, 30, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ffb03a"; ctx.lineWidth = 2.4;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(x + rng.range(-20, 20), y + rng.range(-6, 18));
      ctx.lineTo(x + rng.range(-14, 14), y + rng.range(-2, 20));
      ctx.stroke();
    }
    ctx.fillStyle = "#fff0c0";
    ctx.beginPath(); ctx.ellipse(x, y + 6, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  } else if (id === "arch") {
    ctx.fillStyle = "#31374d";
    ctx.fillRect(x - 24, y - 30, 13, 52);
    ctx.fillRect(x + 11, y - 22, 13, 44);
    ctx.beginPath();
    ctx.moveTo(x - 26, y - 30); ctx.quadraticCurveTo(x, y - 52, x + 26, y - 22);
    ctx.lineTo(x + 26, y - 12); ctx.quadraticCurveTo(x, y - 38, x - 26, y - 18);
    ctx.closePath(); ctx.fillStyle = "#3d4460"; ctx.fill();
    ctx.strokeStyle = "rgba(200,215,245,0.35)"; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = "rgba(255,205,130,0.2)";
    ctx.fillRect(x - 24, y - 30, 4, 52);
  }
  ctx.restore();
}
export function drawOverlays(ctx, state, t) {
  const drawSet = (hexes, fill, stroke) => {
    for (const hex of hexes) {
      const { x, y } = hexToPixel(hex.q, hex.r);
      hexPath(ctx, x, y, HEX_SIZE - 3);
      ctx.fillStyle = fill; ctx.fill();
      ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke();
    }
  };
  // attack range first as a light coral wash, movement amber on top: neither hides the board
  if (state.attackHexes) drawSet(state.attackHexes, "rgba(255,90,70,0.13)", "rgba(255,130,110,0.55)");
  if (state.moveHexes) drawSet(state.moveHexes, "rgba(255,190,80,0.42)", "rgba(255,220,140,1)");
  if (state.pathPreview && state.pathPreview.length > 1) {
    ctx.strokeStyle = "#ffe9bd"; ctx.lineWidth = 4; ctx.setLineDash([2, 7]); ctx.lineCap = "round";
    ctx.beginPath();
    state.pathPreview.forEach((hex, i) => {
      const p = hexToPixel(hex.q, hex.r);
      i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
    });
    ctx.stroke(); ctx.setLineDash([]);
    const end = state.pathPreview[state.pathPreview.length - 1];
    const ep = hexToPixel(end.q, end.r);
    ctx.fillStyle = "#241503"; ctx.beginPath(); ctx.arc(ep.x + 20, ep.y - 22, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffd27d"; ctx.font = "bold 15px Georgia"; ctx.textAlign = "center";
    ctx.fillText(String(state.pathCost), ep.x + 20, ep.y - 17);
  }
  for (const line of state.telegraphs || []) {
    const a = hexToPixel(line.from.q, line.from.r), b = hexToPixel(line.to.q, line.to.r);
    ctx.strokeStyle = "rgba(255,90,70,0.9)"; ctx.lineWidth = 3; ctx.setLineDash([7, 6]);
    ctx.beginPath(); ctx.moveTo(a.x, a.y - 18); ctx.lineTo(b.x, b.y - 18); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#ff6b57"; ctx.font = "bold 24px Georgia"; ctx.textAlign = "center";
    ctx.fillText("!", b.x, b.y - 46);
  }
  if (state.cursor && state.phase === "hero") {
    const { x, y } = hexToPixel(state.cursor.q, state.cursor.r);
    hexPath(ctx, x, y, HEX_SIZE - 1);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3; ctx.stroke();
  }
  void t;
}
export function drawEmberParticles(ctx, w, h, t, seed) {
  const rng = new SeededRng(seed || "embers");
  for (let i = 0; i < 70; i++) {
    const baseX = rng.range(0, w), baseY = rng.range(0, h), speed = rng.range(9, 26);
    const y = ((baseY - (t / 1000) * speed) % h + h) % h;
    const x = baseX + Math.sin(t / 800 + i * 1.7) * 12;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t / 500 + i));
    ctx.fillStyle = "rgba(255," + Math.round(150 + tw * 70) + ",70," + (0.35 + tw * 0.55) + ")";
    ctx.beginPath(); ctx.arc(x, y, rng.range(1.2, 2.8), 0, Math.PI * 2); ctx.fill();
  }
}
export function drawFloatingTexts(ctx, state) {
  ctx.textAlign = "center";
  for (const fx of state.floating || []) {
    ctx.font = "bold " + (fx.big ? 34 : 25) + "px Georgia";
    ctx.lineWidth = 5; ctx.strokeStyle = "rgba(10,8,20,0.9)";
    ctx.strokeText(fx.text, fx.x, fx.y);
    ctx.fillStyle = fx.color;
    ctx.fillText(fx.text, fx.x, fx.y);
  }
}
export function drawBoard(ctx, state, t) {
  drawBackdrop(ctx, 920, 612, t);
  for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) drawTerrainHex(ctx, state, q, r, t);
  drawOverlays(ctx, state, t);
  void keyOf;
}
