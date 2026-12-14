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
  const accent = hit.kind === "bat" ? "#ff5376" : hit.combo >= 3 ? "#ffbc17" : "#0be8ff";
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
