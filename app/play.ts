import { difficulty, type Point, type Round } from "../lib/game";
import { bird, effect, reaction } from "./art";
import type { Sound } from "./audio";
import { Trail } from "./strike";

export function play(
  canvas: HTMLCanvasElement,
  round: Round,
  sound: Sound,
  refresh: () => void,
  pause: () => void,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Canvas unavailable");
  const c = ctx;
  let w = round.viewport?.width ?? canvas.clientWidth,
    h = round.viewport?.height ?? canvas.clientHeight;
  function resize() {
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    if (!width || !height) return;
    for (const b of [...round.birds, ...round.hits]) {
      b.origin *= width / w;
      b.x *= width / w;
      b.y *= height / h;
      b.speed *= height / h;
      b.radius *= Math.min(width * 0.092, height * 0.104, 57) / Math.min(w * 0.092, h * 0.104, 57);
    }
    round.viewport = { width, height };
    w = width;
    h = height;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = w * ratio;
    canvas.height = h * ratio;
    c.scale(ratio, ratio);
  }
  resize();
  let id: number | undefined, last: Point | undefined;
  const trail = new Trail();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  function start(e: PointerEvent) {
    if (id !== undefined || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    id = e.pointerId;
    round.beginStroke();
    last = { x: e.clientX, y: e.clientY };
    trail.clear();
  }
  function move(e: PointerEvent) {
    if (id !== e.pointerId || !last) return;
    const p = { x: e.clientX, y: e.clientY };
    const hits = round.slice(last, p);
    if (hits.length) sound.react(hits);
    if (hits.length) refresh();
    trail.add(last, p);
    last = p;
  }
  function end(e: PointerEvent) {
    if (e.pointerId !== id) return;
    if (e.type === "pointerup") move(e);
    id = undefined;
    last = undefined;
  }
  let frame = 0,
    previous = performance.now();
  function tick(now: number) {
    const before = Math.ceil(round.time);
    const spawn = round.step(Math.max(0, (now - previous) / 1000), w, h);
    previous = now;
    if (spawn) sound.call(spawn);
    const after = Math.ceil(round.time);
    if (before !== after) {
      const stage = difficulty(after).stage;
      if (stage > difficulty(before).stage && after > 0) {
        const pitch = 360 + stage * 100;
        sound.tone(pitch, pitch * 1.3, 0.14);
        sound.tone(pitch * 1.5, pitch * 2, 0.21, 0.11);
      }
      refresh();
    }
    if (!round.time) return;
    c.clearRect(0, 0, w, h);
    for (const b of round.birds) {
      c.save();
      c.translate(b.x, b.y);
      c.scale(b.radius / 46, b.radius / 46);
      c.rotate(Math.cos(b.phase) * 0.17);
      bird(c, b.kind, b.phase, !!b.formation);
      c.restore();
    }
    for (const hit of round.hits) {
      c.save();
      c.translate(hit.x, hit.y);
      c.scale(hit.radius / 46, hit.radius / 46);
      effect(c, hit, reducedMotion.matches);
      c.restore();
    }
    trail.draw(c, now);
    const lastBat = round.hits.findLast((hit) => hit.kind === "bat" && hit.age < 0.7);
    const lastEvent = lastBat ?? round.hits.findLast((hit) => hit.combo >= 2);
    if (lastEvent) reaction(c, lastEvent, w, h, reducedMotion.matches);
    frame = requestAnimationFrame(tick);
  }
  function visibility() {
    if (document.hidden) pause();
  }
  function key(e: KeyboardEvent) {
    if (e.key === "Escape") pause();
  }
  canvas.addEventListener("pointerdown", start);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", visibility);
  window.addEventListener("keydown", key);
  frame = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(frame);
    canvas.removeEventListener("pointerdown", start);
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerup", end);
    canvas.removeEventListener("pointercancel", end);
    window.removeEventListener("resize", resize);
    document.removeEventListener("visibilitychange", visibility);
    window.removeEventListener("keydown", key);
  };
}
