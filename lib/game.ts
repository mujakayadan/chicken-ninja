export const points = { chicken: 10, duck: 15, goose: 25, turkey: 50, bat: -25 };
export type Kind = keyof typeof points;
export type Point = { x: number; y: number };
export type Flyer = Point & {
  kind: Kind;
  origin: number;
  phase: number;
  speed: number;
  radius: number;
};
export type Hit = Flyer & { age: number; value: number; combo: number };
export const duration = 60;

export function species(random: number): Kind {
  if (random < 0.42) return "chicken";
  if (random < 0.66) return "duck";
  if (random < 0.81) return "goose";
  if (random < 0.86) return "turkey";
  return "bat";
}

export function intersects(a: Point, b: Point, target: Flyer) {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  const length = dx * dx + dy * dy;
  if (!length) return false;
  const t = Math.max(0, Math.min(1, ((target.x - a.x) * dx + (target.y - a.y) * dy) / length));
  return Math.hypot(a.x + t * dx - target.x, a.y + t * dy - target.y) <= target.radius;
}

export class Round {
  score = 0;
  time = duration;
  sliced = 0;
  combo = 0;
  longest = 0;
  birds: Flyer[] = [];
  hits: Hit[] = [];
  next = 0;
  private count = 0;
  viewport?: { width: number; height: number };

  step(dt: number, w: number, h: number, random = Math.random) {
    this.time = Math.max(0, this.time - dt);
    for (const bird of this.birds) {
      bird.y += bird.speed * dt;
      bird.phase += dt * 2.5;
      bird.x = bird.origin + Math.sin(bird.phase) * Math.min(w * 0.065, 64);
    }
    this.birds = this.birds.filter((b) => b.y < h + b.radius * 2);
    for (const hit of this.hits) hit.age += dt;
    this.hits = this.hits.filter((hit) => hit.age < 0.85);
    this.next -= dt;
    if (this.next > 0 || this.time < 0.6) return;
    const progress = 1 - this.time / duration;
    const kind = this.count++ === 0 ? "chicken" : species(random());
    const radius = Math.min(w * 0.092, h * 0.104, 57) * (kind === "turkey" ? 1.15 : 1);
    const margin = radius * 1.6 + Math.min(w * 0.065, 64);
    let x = w / 2;
    for (let i = 0; i < 8; i++) {
      x = margin + random() * (w - 2 * margin);
      if (this.birds.every((b) => b.y > radius * 2 || Math.abs(b.x - x) > radius * 2.3)) break;
    }
    const bird = {
      kind,
      x,
      y: -radius,
      origin: x,
      radius,
      phase: random() * 6.28,
      speed: (h + 2 * radius) * (0.26 + 0.19 * progress + random() * 0.07),
    };
    this.birds.push(bird);
    this.birds.sort((a, b) => Number(a.kind === "bat") - Number(b.kind === "bat"));
    this.next = (0.88 - 0.52 * progress) * (0.8 + random() * 0.4);
    return kind;
  }

  slice(a: Point, b: Point) {
    if (this.time <= 0) return [];
    const hits: Hit[] = [];
    const targets = this.birds.filter((bird) => intersects(a, b, bird));
    targets.sort((u, v) => (u.x - v.x) * (b.x - a.x) + (u.y - v.y) * (b.y - a.y));
    for (const bird of targets) {
      const bat = bird.kind === "bat";
      this.combo = bat ? 0 : this.combo + 1;
      if (!bat) this.sliced++;
      this.longest = Math.max(this.combo, this.longest);
      const value = points[bird.kind] + Math.max(0, this.combo - 1) * 5;
      this.score += value;
      hits.push({ ...bird, value, combo: this.combo, age: 0 });
    }
    this.hits.push(...hits);
    this.birds = this.birds.filter((bird) => !targets.includes(bird));
    return hits;
  }
}
