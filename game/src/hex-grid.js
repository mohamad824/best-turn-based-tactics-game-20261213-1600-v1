// hex-grid.js — pointy-top axial hex math: neighbours, distance, lines, pixel layout.
export const COLS = 11;
export const ROWS = 8;
export const HEX_SIZE = 38;
export const ORIGIN_X = 34;
export const ORIGIN_Y = 86;
const DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
export function keyOf(q, r) { return q + "," + r; }
export function inBounds(q, r) { return q >= 0 && q < COLS && r >= 0 && r < ROWS; }
export function hexDistance(a, b) {
  const dq = a.q - b.q, dr = a.r - b.r;
  return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
}
export function hexNeighbours(hex) {
  const out = [];
  for (const [dq, dr] of DIRS) {
    const q = hex.q + dq, r = hex.r + dr;
    if (inBounds(q, r)) out.push({ q, r });
  }
  return out;
}
export function hexToPixel(q, r) {
  return {
    x: ORIGIN_X + HEX_SIZE * Math.sqrt(3) * (q + r / 2),
    y: ORIGIN_Y + HEX_SIZE * 1.5 * r,
  };
}
export function hexCorners(cx, cy, size) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i - 30);
    pts.push({ x: cx + size * Math.cos(angle), y: cy + size * Math.sin(angle) });
  }
  return pts;
}
export function pixelToHex(x, y) {
  let best = null, bestDist = Infinity;
  for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) {
    const p = hexToPixel(q, r);
    const d = (p.x - x) ** 2 + (p.y - y) ** 2;
    if (d < bestDist) { bestDist = d; best = { q, r }; }
  }
  return bestDist <= HEX_SIZE * HEX_SIZE * 1.15 ? best : null;
}
export function hexLine(a, b) {
  const n = hexDistance(a, b);
  if (n === 0) return [{ q: a.q, r: a.r }];
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const q = a.q + (b.q - a.q) * t, r = a.r + (b.r - a.r) * t;
    const s = -q - r;
    let rq = Math.round(q), rr = Math.round(r);
    const rs = Math.round(s);
    if (Math.abs(rq - q) > Math.abs(rr - r) && Math.abs(rq - q) > Math.abs(rs - s)) rq = -rr - rs;
    else if (Math.abs(rr - r) > Math.abs(rs - s)) rr = -rq - rs;
    out.push({ q: rq, r: rr });
  }
  return out;
}
export function hexRing(center, radius) {
  const out = [];
  for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) {
    if (hexDistance(center, { q, r }) === radius) out.push({ q, r });
  }
  return out;
}
export function allHexes() {
  const out = [];
  for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) out.push({ q, r });
  return out;
}
