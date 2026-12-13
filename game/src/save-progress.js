// save-progress.js — remembers wave, relics and best grade between visits (local only).
const SAVE_KEY = "emberline-tactics-save";
export function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (err) { /* storage unavailable: play session-only */ }
  return { wave: 0, relics: [], bestGrade: null, victories: 0 };
}
export function saveProgress(progress) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch (err) { /* ignore */ }
}
export function recordVictory(progress, grade) {
  progress.victories++;
  const rank = { S: 4, A: 3, B: 2, C: 1 };
  if (!progress.bestGrade || rank[grade] > rank[progress.bestGrade]) progress.bestGrade = grade;
  saveProgress(progress);
}
