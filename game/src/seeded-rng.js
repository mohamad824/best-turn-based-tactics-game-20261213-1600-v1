// seeded-rng.js — deterministic randomness so every battle and screenshot replays identically.
export function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export class SeededRng {
  constructor(seedText) { this.state = hashSeed(String(seedText)) || 1; }
  next() { // mulberry32
    this.state = (this.state + 0x6D2B79F5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  range(lo, hi) { return lo + this.next() * (hi - lo); }
  int(lo, hi) { return lo + Math.floor(this.next() * (hi - lo + 1)); }
  chance(percent) { return this.next() * 100 < percent; }
  pick(list) { return list[Math.floor(this.next() * list.length)]; }
}
export function seedFromUrl() {
  const params = new URLSearchParams(location.search);
  return params.get("seed") || "emberline-dusk";
}
export function shotModeFromUrl() {
  const params = new URLSearchParams(location.search);
  const shot = params.get("shot");
  return ["cover", "forecast", "enemy", "victory"].includes(shot) ? shot : null;
}
