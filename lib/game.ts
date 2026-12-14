export const points = {
  chicken: 10,
  duck: 15,
  goose: 25,
  puffin: 20,
  parrot: 30,
  owl: 35,
  turkey: 50,
  bat: -25,
};
export type Kind = keyof typeof points;
export type Point = { x: number; y: number };
export type Flyer = Point & {
  kind: Kind;
  origin: number;
  formation?: {
    slot: number;
    size: number;
    center: number;
    slope: number;
    travel: number;
    seconds: number;
  };
  phase: number;
  speed: number;
  radius: number;
};
export type Hit = Flyer & { age: number; value: number; combo: number; angle: number };
export const duration = 60;

const batThreshold = 0.86;
const stages = [
  { label: "Warm-up", from: 0 },
  { label: "Swift", from: 15 },
  { label: "Frenzy", from: 30 },
  { label: "Final rush", from: 50 },
] as const;

export function difficulty(remaining: number) {
  const elapsed = Math.min(duration, Math.max(0, duration - remaining));
  const stage = stages.findLastIndex((s) => elapsed >= s.from);
  // Time supplies most of the ramp. Each stage change gives a small extra push.
  const pressure = (0.64 * elapsed) / duration + 0.12 * stage;
  return {
    stage,
    label: stages[stage]?.label ?? stages[0].label,
    batChance: elapsed < 5 ? 0 : 0.055 + 0.245 * pressure,
    fallRate: 0.235 + 0.38 * pressure,
    interval: 0.96 / (1 + 1.45 * pressure + 1.55 * pressure ** 2),
    drift: 0.045 + 0.056 * pressure,
    flockSeconds: 3.8 - 1.54 * pressure,
  };
}

export function species(random: number): Kind {
  if (random < 0.3) return "chicken";
  if (random < 0.48) return "duck";
  if (random < 0.6) return "goose";
  if (random < 0.69) return "puffin";
  if (random < 0.76) return "parrot";
  if (random < 0.81) return "owl";
  if (random < batThreshold) return "turkey";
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

// The flock fans out above and below a short, straight swipe window.
function positionMember(bird: Flyer, w: number, h: number, dt: number) {
  const group = bird.formation;
  if (!group) return;
  group.travel += dt / group.seconds;
  const { slot, size, travel, center, slope } = group;
  const radius = Math.min(w / (size * 2.66 + 1), h * 0.093, 53);
  const spread = Math.max(0, Math.abs(travel - 0.5) - 0.115) / 0.385;
  const fan = Math.min((w * 0.86) / (size - 1), radius * 5);
  const spacing = radius * 2.48;
  const width = spacing + (fan - spacing) * spread * spread;
  const margin = Math.min(w / 2, (width * (size - 1)) / 2 + radius * 1.48);
  const focus = margin + (w - 2 * margin) * center;
  bird.radius = radius;
  bird.x = focus + slot * width;
  // Ease into the center so the player can finish a swipe before the flock dives.
  const descent = travel + 0.116 * Math.sin(2 * Math.PI * travel);
  bird.y =
    descent * (h + 4 * radius) -
    2 * radius +
    slot * radius * slope -
    Math.abs(slot) * radius * spread * 2.2;
}

export class Round {
  score = 0;
  time = duration;
  sliced = 0;
  combo = 0;
  longest = 0;
  private lastMove = Infinity;
  private lastHit = Infinity;
  beginStroke() {
    this.combo = 0;
    this.lastMove = this.time;
  }
  birds: Flyer[] = [];
  hits: Hit[] = [];
  next = 0;
  private count = 0;
  private untilFlock = 2.6;
  private waves = 0;
  private lastWasBat = false;
  private flock(w: number, h: number, random: () => number) {
    const size = this.waves === 0 ? 3 : 2 + Math.floor(random() * 3);
    this.waves++;
    const center = 0.2 + random() * 0.6;
    const slope = (random() - 0.5) * 0.56;
    const seconds = difficulty(this.time).flockSeconds;
    const phase = random() * Math.PI * 2;
    const lead = species(random() * batThreshold);
    for (let i = 0; i < size; i++) {
      const member: Flyer = {
        kind: i === 0 ? lead : species(random() * batThreshold),
        x: 0,
        y: 0,
        origin: 0,
        phase: phase + i * 0.19,
        radius: 0,
        speed: 0,
        formation: { slot: i - (size - 1) / 2, size, center, slope, travel: 0, seconds },
      };
      positionMember(member, w, h, 0);
      this.birds.push(member);
    }
    this.next = seconds * 0.4;
    this.lastWasBat = false;
    this.untilFlock = 4.4 + random() * 1.7 + this.time / duration;
    return lead;
  }
  viewport?: { width: number; height: number };

  step(dt: number, w: number, h: number, random = Math.random) {
    this.time = Math.max(0, this.time - dt);
    const pace = difficulty(this.time);
    const drift = Math.min(w * pace.drift, pace.drift * 1100);
    for (const bird of this.birds) {
      if (bird.formation) {
        positionMember(bird, w, h, dt);
      } else {
        bird.y += bird.speed * dt;

        bird.x = bird.origin + Math.sin(bird.phase) * drift;
      }

      bird.phase += dt * 2.5;
    }
    this.birds = this.birds.filter((b) => b.y < h + b.radius * 2);
    for (const hit of this.hits) hit.age += dt;
    this.hits = this.hits.filter((hit) => hit.age < 0.85);
    this.untilFlock -= dt;
    if (this.untilFlock <= 0 && this.time > 1.9 && this.count > 0) return this.flock(w, h, random);
    this.next -= dt;
    if (this.untilFlock > 0 && this.untilFlock < 0.9 && this.time - this.untilFlock > 1.9) return;
    if (this.next > 0 || this.time < 0.6) return;
    const batChance = this.lastWasBat ? 0 : pace.batChance;
    const roll = this.count++ === 0 ? 0 : random();
    const kind = roll >= 1 - batChance ? "bat" : species((roll / (1 - batChance)) * batThreshold);
    this.lastWasBat = kind === "bat";
    const radius = Math.min(w * 0.092, h * 0.104, 57) * (kind === "turkey" ? 1.15 : 1);
    const margin = radius * 1.6 + drift;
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
      speed: (h + 2 * radius) * (pace.fallRate + random() * 0.07),
    };
    this.birds.push(bird);
    this.birds.sort((a, b) => Number(a.kind === "bat") - Number(b.kind === "bat"));
    this.next = pace.interval * (0.8 + random() * 0.4);
    return kind;
  }

  slice(a: Point, b: Point) {
    if (this.time <= 0) return [];
    if (a.x === b.x && a.y === b.y) return [];
    if (this.lastMove - this.time > 0.18 || this.lastHit - this.time > 0.55) this.combo = 0;
    this.lastMove = this.time;
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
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
      this.lastHit = this.time;
      hits.push({ ...bird, value, combo: this.combo, age: 0, angle });
    }
    this.hits.push(...hits);
    this.birds = this.birds.filter((bird) => !targets.includes(bird));
    return hits;
  }
}
