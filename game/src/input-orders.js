// input-orders.js — mouse and keyboard orders: select, path preview, confirm, cancel, cycle, end turn.
import { pixelToHex, inBounds } from "./hex-grid.js";
export function attachInput(canvas, handlers) {
  canvas.addEventListener("mousemove", (ev) => {
    const rect = canvas.getBoundingClientRect();
    const hex = pixelToHex((ev.clientX - rect.left) * (canvas.width / rect.width),
      (ev.clientY - rect.top) * (canvas.height / rect.height));
    handlers.onHover(hex);
  });
  canvas.addEventListener("click", (ev) => {
    const rect = canvas.getBoundingClientRect();
    const hex = pixelToHex((ev.clientX - rect.left) * (canvas.width / rect.width),
      (ev.clientY - rect.top) * (canvas.height / rect.height));
    if (hex) handlers.onClick(hex);
  });
  window.addEventListener("keydown", (ev) => {
    const k = ev.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " ", "tab"].includes(k)) ev.preventDefault();
    handlers.onKey(k, ev);
  });
}
export function moveCursor(cursor, key) {
  const deltas = {
    arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0],
    arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1],
  };
  const d = deltas[key];
  if (!d) return cursor;
  const next = { q: cursor.q + d[0], r: cursor.r + d[1] };
  return inBounds(next.q, next.r) ? next : cursor;
}
