import type { Hit, Point } from "../lib/game";

type Pen = CanvasRenderingContext2D;
type Sample = Point & { time: number };
export class Trail {
  private path: Sample[] = [];
  clear() {
    this.path = [];
  }
  add(a: Point, b: Point) {
    const time = performance.now();
    if (Math.hypot(a.x - b.x, a.y - b.y) < 0.1) return;
    const tail = this.path.at(-1);
    if (!tail || time - tail.time > 145) this.path = [{ ...a, time }];
    this.path.push({ ...b, time });
  }
  draw(c: Pen, now: number) {
    this.path = this.path.filter((p) => now - p.time < 180).slice(-80);
    const path = this.path;
    const tip = path.at(-1);
    if (!tip || path.length < 2) return;
    const fade = Math.min(1, (180 - now + tip.time) / 110);
    c.save();
    c.globalAlpha = fade;
    c.globalCompositeOperation = "lighter";
    c.lineJoin = "round";
    c.lineCap = "round";
    const size = Math.min(1.25, Math.max(0.75, c.canvas.clientWidth / 900));
    for (const [width, color] of [
      [21, "#087fff58"],
      [11, "#33ecff"],
      [5, "#ffffff"],
    ] as const) {
      let previous = path[0];
      for (const [i, point] of path.entries()) {
        if (previous && i) {
          const t = i / (path.length - 1);
          c.lineWidth = size * width * fade * t ** 0.7;
          c.strokeStyle = color;
          c.beginPath();
          c.moveTo(previous.x, previous.y);
          c.lineTo(point.x, point.y);
          c.stroke();
        }
        previous = point;
      }
    }
    c.translate(tip.x, tip.y);
    c.scale(fade * size, fade * size);
    c.fillStyle = "white";
    c.shadowColor = "#10eaff";
    c.shadowBlur = 9;
    for (let i = 0; i < 2; i++) {
      c.beginPath();
      c.ellipse(0, 0, 2.6, 17, 0.4 + (i * Math.PI) / 2, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }
}
export function burst(c: Pen, hit: Hit) {
  const t = hit.age;
  if (t > 0.56) return;
  c.save();
  c.rotate(hit.angle);
  const accent = hit.combo >= 3 ? "#ffbc17" : "#0be8ff";
  c.globalAlpha = Math.min(1, (0.56 - t) * 4);
  const d = 1 - (1 - t / 0.56) ** 3;
  for (let i = 0; i < 14; i++) {
    c.save();
    const angle = i * 2.4;
    c.translate(
      Math.cos(angle) * (35 + d * (60 + (i % 4) * 19)),
      Math.sin(angle) * (28 + d * (50 + i * 3)) + 160 * t * t,
    );
    c.rotate(angle + t * 5);
    c.fillStyle = i % 3 === 0 ? accent : "#fffde5";
    c.beginPath();
    c.moveTo(-13, 0);
    c.quadraticCurveTo(1, -7, 12, 0);
    c.quadraticCurveTo(3, 4, -13, 0);
    c.fill();
    c.restore();
  }
  if (t < 0.26) {
    c.globalAlpha = 1 - t / 0.26;
    c.strokeStyle = accent;
    c.lineWidth = 5 * (1 - t / 0.26);
    c.beginPath();
    c.arc(0, 0, 20 + d * 64, 0, 2 * Math.PI);
    c.stroke();
    c.shadowBlur = 15;
    c.shadowColor = accent;
    c.scale(1 + d * 0.6, 1 - t / 0.26);
    c.beginPath();
    c.moveTo(-121, 5);
    c.quadraticCurveTo(0, -20, 134, -5);
    c.quadraticCurveTo(0, 9, -121, 5);
    c.fillStyle = accent;
    c.fill();
    c.scale(0.97, 0.44);
    c.fillStyle = "white";
    c.fill();
  }
  c.restore();
}

export function batBurst(c: Pen, hit: Hit, reducedMotion: boolean) {
  const duration = 0.62;
  const t = hit.age / duration;
  if (t >= 1) return;
  const spread = reducedMotion ? 0.28 : 1 - (1 - t) ** 3;
  c.save();
  c.globalAlpha = Math.min(1, (1 - t) * 2.2);
  c.rotate(hit.angle);
  for (const [r, width, color] of [
    [33 + spread * 75, 7, "#3b174d"],
    [23 + spread * 63, 4, "#ff678d"],
  ] as const) {
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke();
  }
  if (!reducedMotion) {
    for (let i = 0; i < 16; i++) {
      const angle = (i * Math.PI) / 8;
      const range = 34 + spread * (62 + (i % 3) * 16);
      c.save();
      c.translate(Math.cos(angle) * range, Math.sin(angle) * range);
      c.rotate(angle + t * 1.45);
      c.fillStyle = i % 2 ? "#913be3" : "#ffa0ad";
      c.beginPath();
      c.moveTo(18, 0);
      c.lineTo(-8, -5);
      c.lineTo(-3, 0);
      c.lineTo(-8, 5);
      c.closePath();
      c.fill();
      c.restore();
    }
  }
  c.beginPath();
  c.moveTo(-88, 16);
  c.lineTo(-25, -15);
  c.lineTo(-8, 2);
  c.lineTo(36, -21);
  c.lineTo(19, 8);
  c.lineTo(87, -12);
  c.lineJoin = "round";
  c.lineWidth = 12;
  c.strokeStyle = "#3b174d";
  c.stroke();
  c.lineWidth = 4;
  c.strokeStyle = "#ff9bb8";
  c.stroke();
  c.restore();
}
