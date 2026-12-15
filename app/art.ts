import type { Hit, Kind } from "../lib/game";
import { batBurst, burst } from "./strike";

type Pen = CanvasRenderingContext2D;
const ink = "#171731",
  gold = "#ffac18",
  red = "#f12d39",
  white = "#fffdf4";
function paint(c: Pen, color: string, width = 3.4) {
  c.fillStyle = color;
  c.fill();
  if (width) {
    c.strokeStyle = ink;
    c.lineWidth = width;
    c.stroke();
  }
}
function oval(
  c: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  width = 3.4,
  angle = 0,
) {
  c.beginPath();
  c.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
  paint(c, color, width);
}
function shape(c: Pen, path: string, color: string, width = 3.4) {
  const p = new Path2D(path);
  c.fillStyle = color;
  c.fill(p);
  if (width) {
    c.strokeStyle = ink;
    c.lineWidth = width;
    c.stroke(p);
  }
}
function mirror(c: Pen, draw: () => void) {
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    draw();
    c.restore();
  }
}

const plumage: Record<Kind, string> = {
  chicken: white,
  goose: white,
  duck: "#ffdb32",
  turkey: "#ac532c",
  bat: "#534488",
  parrot: "#1ad688",
  owl: "#b46b3c",
  puffin: "#283451",
};

function markings(c: Pen, kind: Kind) {
  if (kind === "owl") {
    mirror(c, () => {
      shape(c, "M7 -23 L30 -39 L28 -9Z", "#864622");
      oval(c, 14, -5, 16, 17, "#ffde9a", 2);
      oval(c, 13, -5, 10, 11, "#ffbc14", 0);
      shape(c, "M2 16 L9 19 L14 15 Q12 27 2 16", "#99522b", 0);
    });
  }
  if (kind === "puffin") {
    mirror(c, () => oval(c, 12, 0, 16, 20, white, 0, -0.27));
    oval(c, 0, 18, 20, 13, white, 0);
  }
  if (kind === "parrot") {
    shape(c, "M-16 -20 Q-27 -47 -4 -32 Q-6 -54 8 -33 Q30 -45 15 -19Z", "#ef344b", 3);
    mirror(c, () => oval(c, 14, -5, 12, 13, "#ffffd9", 0));
    oval(c, 0, 19, 20, 13, "#ffee54", 0);
  }
}
export function bird(c: Pen, kind: Kind, phase: number, inFlock = false) {
  const bat = kind === "bat",
    duck = kind === "duck",
    turkey = kind === "turkey",
    goose = kind === "goose";
  const color = plumage[kind];
  c.lineJoin = "round";
  if (turkey) {
    for (let i = -3; i <= 3; i++) {
      c.save();
      c.rotate(i * 0.44);
      oval(c, 0, -31, 13, 30, "#803126");
      oval(c, 0, -48, 9, 7, "#ffae30", 0);
      c.restore();
    }
  }
  mirror(c, () => {
    c.translate(19, 0);
    if (inFlock) c.scale(0.76, 1);
    c.rotate(Math.sin(phase * 6) * 0.72);
    if (bat) shape(c, "M0 0 Q31 -47 58 -25 Q43 -17 49 5 Q30 -2 27 17 Q14 7 0 20Z", "#784aba");
    else {
      shape(
        c,
        "M0 -8 C23 -11 47 -51 48 -24 Q48 -16 41 -11 C59 -17 49 4 35 6 C51 8 33 30 0 17Z",
        color,
      );
      shape(c, "M4 8 Q22 14 40 -5 Q38 0 27 7 L36 9 Q26 20 6 15Z", "#29287635", 0);
    }
  });
  if (!bat) mirror(c, () => oval(c, 16, 33, 11, 6, gold, 3, -0.32));
  if (bat)
    mirror(c, () => {
      shape(c, "M6 -14 Q36 -61 28 -5Z", "#554089");
      shape(c, "M15 -14 L27 -30 L24 -10Z", "#ff7ca8", 0);
    });
  oval(c, 0, bat ? 1 : 6, bat ? 29 : 34, bat ? 25 : 32, color);
  oval(
    c,
    0,
    bat ? 12 : 19,
    bat ? 17 : 24,
    bat ? 11 : 15,
    bat ? "#8264b4" : turkey ? "#dd8144" : duck ? "#fff198" : "#e2e7fa",
    0,
  );
  markings(c, kind);
  if (goose || turkey) {
    shape(
      c,
      "M-16 8 Q-7 -6 -18 -25 C-28 -59 26 -60 21 -28 Q16 -12 23 4 Q8 26 -16 8",
      goose ? white : "#63c6ef",
    );
    c.translate(2, -24);
  }
  if (kind === "chicken") {
    shape(c, "M-15 -23 C-31 -50 -8 -43 -8 -35 C-10 -54 11 -51 7 -35 C22 -46 27 -23 11 -20Z", red);
    oval(c, 0, 13, 7, 10, red, 2);
  }
  if (duck) shape(c, "M-10 -23 Q-24 -44 -5 -33 Q8 -46 5 -23", color, 2);
  mirror(c, () => {
    oval(c, 13, -6, bat ? 8 : 6, 9, bat ? "#ff394f" : ink, 1.7);
    oval(c, 11, -9, 2.4, 2.6, white, 0);
    if (!bat) oval(c, 22, 4, 5, 3, "#ff8b79", 0);
    if (bat || goose) shape(c, "M3 -10 L23 -20 L21 -14 L6 -6Z", ink, 0);
  });
  if (bat) {
    shape(c, "M-12 6 L-7 16 L-4 8 L4 8 L7 16 L12 6 Q0 10 -12 6Z", white, 2);
  } else if (kind === "puffin") {
    shape(c, "M-15 6 Q0 -12 15 6 L0 20Z", "#ff641d", 2.5);
    shape(c, "M-10 6 Q0 1 10 6 L0 11Z", "#ffda47", 0);
  } else if (kind === "parrot") {
    shape(c, "M-10 5 Q2 -10 12 4 Q12 15 0 19 Q2 8 -10 5Z", ink, 2);
    shape(c, "M-8 4 Q2 -7 10 4 L3 10Z", "#ff952b", 0);
  } else if (duck || goose) {
    shape(c, "M-15 4 Q-2 -5 15 3 C27 18 -25 17 -15 4Z", "#ff8a1d", 2.6);
    shape(c, "M-11 6 Q0 8 12 6 Q1 11 -11 6", ink, 0);
  } else {
    shape(c, "M-12 4 Q0 -10 12 4 L0 13Z", gold, 2.6);
    if (turkey) oval(c, 8, 9, 5, 13, red, 2, -0.18);
  }
}
function roast(c: Pen) {
  c.rotate(-0.25);
  oval(c, 0, 3, 39, 27, "#b04a19");
  oval(c, 1, -4, 34, 18, "#ed8325", 0);
  oval(c, -8, -12, 14, 4, "#ffcf64", 0, -0.2);
  mirror(c, () => {
    shape(c, "M19 0 L35 -20 C31 -30 44 -33 44 -25 C55 -26 51 -13 41 -14 L29 4Z", white, 3);
    shape(c, "M35 -7 C4 -9 -1 34 21 27 Q36 25 35 -7Z", "#e2751e", 3);
    oval(c, 22, 6, 4, 7, "#ffba44", 0, 0.55);
  });
}
export function effect(c: Pen, hit: Hit, reducedMotion: boolean) {
  const t = hit.age;
  const bat = hit.kind === "bat";
  c.globalAlpha = Math.min(1, (0.85 - t) * 4);
  if (bat) {
    batBurst(c, hit, reducedMotion);
    return;
  }

  c.save();
  c.translate(0, 170 * t * t - 67 * t);
  c.rotate(t * 3);
  roast(c);
  c.restore();
  burst(c, hit);

  c.textAlign = "center";
  c.lineWidth = 6;
  c.strokeStyle = ink;
  c.fillStyle = "#ffed4d";
  c.font = "34px Arcade, sans-serif";
  const value = `+${hit.value}`;
  const y = Math.max((-hit.y * 46) / hit.radius + 33, -36 - t * 48);
  c.strokeText(value, 0, y);
  c.fillText(value, 0, y);
}

function batVignette(c: Pen, w: number, h: number, age: number) {
  const r = Math.hypot(w, h) / 2;
  const color = c.createRadialGradient(w / 2, h / 2, r * 0.32, w / 2, h / 2, r);
  color.addColorStop(0, "#300b3000");
  color.addColorStop(1, "#300b30b0");
  c.globalAlpha = 1 - age / 0.42;
  c.fillStyle = color;
  c.fillRect(0, 0, w, h);
}

export function reaction(c: Pen, hit: Hit, w: number, h: number, reducedMotion: boolean) {
  const bat = hit.kind === "bat";
  if (!bat && hit.combo < 2) return;
  const label = bat ? `BAT HIT  −${Math.abs(hit.value)}` : `${hit.combo}× COMBO!`;
  const size = Math.min(48, w * (bat ? 0.072 : 0.092), h * 0.072);
  const pop = reducedMotion ? 1 : 1 + 0.15 * Math.sin(Math.min(1, hit.age * 5) * Math.PI);
  c.save();
  if (bat && !reducedMotion && hit.age < 0.42) batVignette(c, w, h, hit.age);
  const rise = reducedMotion ? 0 : hit.age * 15;
  c.translate(w / 2, Math.min(h * 0.38, Math.max(102, h * 0.2)) - rise);
  c.scale(pop, pop);
  if (!reducedMotion) c.rotate(-0.055);
  c.globalAlpha = Math.min(1, Math.max(0, ((bat ? 0.7 : 0.85) - hit.age) * 4));
  c.font = `${size}px Arcade, sans-serif`;
  c.textAlign = "center";
  c.lineJoin = "round";
  c.lineWidth = size * 0.19;
  c.strokeStyle = ink;
  c.strokeText(label, 0, 0);
  c.fillStyle = bat ? "#ffa0ad" : hit.combo >= 3 ? "#ffdb36" : white;
  c.fillText(label, 0, 0);
  c.restore();
}
