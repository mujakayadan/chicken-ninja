import { difficulty, type Kind, Round, species } from "./game";

const start = { x: 0, y: 80 },
  end = { x: 400, y: 80 };
function target(kind: Kind, x: number) {
  return { kind, x, y: 80, origin: x, phase: 0, speed: 1, radius: 20 };
}
describe("Arcade rules", () => {
  it("awards each target once and resolves combos in swipe order", () => {
    const round = new Round();
    round.birds = [
      target("bat", 250),
      target("duck", 150),
      target("chicken", 50),
      target("turkey", 350),
    ];
    const hits = round.slice(start, end);
    expect(hits.map((hit) => hit.value)).toEqual([10, 20, -50, 50]);
    expect(hits.map((hit) => hit.combo)).toEqual([1, 2, 0, 1]);
    expect(round.score).toBe(30);
    expect(round.longest).toBe(2);
    expect(round.sliced).toBe(3);
    expect(round.slice(end, start)).toHaveLength(0);
    round.step(1, 400, 800);
    expect(round.hits).toHaveLength(0);
  });
  it("ignores taps and swipes outside the body", () => {
    const round = new Round();
    round.birds = [target("goose", 100)];
    expect(round.slice({ x: 100, y: 80 }, { x: 100, y: 80 })).toHaveLength(0);
    expect(round.slice(start, { x: 79, y: 80 })).toHaveLength(0);
    expect(round.slice(end, start)[0]?.value).toBe(25);
  });
  it("allows a negative score and stops at the deadline", () => {
    const round = new Round();
    round.birds = [target("bat", 90)];
    round.slice(end, start);
    expect(round.score).toBe(-50);
    round.step(61, 400, 800);
    expect(round.time).toBe(0);
    round.birds = [target("duck", 80)];
    expect(round.slice(start, end)).toHaveLength(0);
  });
  it("starts with a flying chicken and makes turkeys rare", () => {
    const round = new Round();
    expect(round.step(0.01, 400, 800, () => 0.5)).toBe("chicken");
    round.step(0.5, 400, 800);
    expect(round.birds[0]?.y).toBeGreaterThan(0);
    const flock = Array.from({ length: 100 }, (_, i) => species(i / 100));
    expect(flock.filter((k) => k === "turkey")).toHaveLength(5);
    expect(new Set(flock).size).toBe(8);
  });
});

describe("flock timing", () => {
  it.each([
    [320, 640],
    [390, 844],
    [1280, 800],
    [844, 390],
  ])("aligns a safe trio at %i by %i", (w, h) => {
    const round = new Round();
    const tick = (dt: number) => round.step(dt, w, h, () => 0.99);
    tick(0.01);
    tick(2.6);
    const trio = round.birds.filter((b) => b.formation);
    expect(trio).toHaveLength(3);
    expect(trio.every((b) => b.kind === "turkey" && b.y < 0)).toBe(true);
    const span = () => Math.max(...trio.map((b) => b.x)) - Math.min(...trio.map((b) => b.x));
    const wide = span();
    tick(1.87);
    expect(span()).toBeLessThan(wide);
    expect(trio.every((b) => b.x > b.radius && b.x < w - b.radius)).toBe(true);
    const hits = round.slice({ x: w, y: h / 2 }, { x: 0, y: h / 2 });
    expect(hits.map((b) => b.value)).toEqual([50, 55, 60]);
    expect(round.longest).toBe(3);
  });
  it.each([0, 0.5, 0.999])("mixes singles with repeated bat-free flocks for roll %f", (roll) => {
    const round = new Round();
    const groups = new Set<number>();
    let count = 0;
    for (let i = 0; i < 600; i++) {
      const spawned = round.step(0.1, 390, 844, () => roll);
      if (!spawned) continue;
      const wave = round.birds.filter((b) => b.formation?.travel === 0);
      if (!wave.length) continue;
      count++;
      expect(wave.every((b) => b.kind !== "bat")).toBe(true);
      groups.add(wave.length);
    }
    expect(count).toBeGreaterThanOrEqual(8);
    expect(groups.has(2 + Math.floor(roll * 3))).toBe(true);
  });
});

it("keeps the opening flock within reach during a 300 ms swipe", () => {
  const round = new Round();
  const tick = (dt: number) => round.step(dt, 390, 844, () => 0.99);
  tick(0.01);
  tick(2.6);
  tick(1.72);
  for (let i = 0; i < 4; i++) {
    const flock = round.birds.filter((b) => b.formation);
    expect(flock).toHaveLength(3);
    expect(flock.every((b) => Math.abs(b.y - 422) < b.radius)).toBe(true);
    tick(0.1);
  }
});

it("resets combos mid-drag after pausing or passing through empty sky", () => {
  const round = new Round();
  round.next = 2;
  const hit = () => {
    round.birds = [target("chicken", 50)];
    return round.slice(start, end)[0]?.combo;
  };
  round.beginStroke();
  expect(hit()).toBe(1);
  round.step(0.1, 400, 800);
  expect(hit()).toBe(2);
  round.step(0.19, 400, 800);
  expect(hit()).toBe(1);
  for (let i = 0; i < 6; i++) {
    round.step(0.1, 400, 800);
    round.slice(start, end);
  }
  expect(hit()).toBe(1);
  round.beginStroke();
  expect(hit()).toBe(1);
});

describe("difficulty", () => {
  it("moves through four stages and starts fresh on replay", () => {
    expect([60, 46, 45, 31, 30, 11, 10, 1].map((t) => difficulty(t).label)).toEqual([
      "Warm-up",
      "Warm-up",
      "Swift",
      "Swift",
      "Frenzy",
      "Frenzy",
      "Final rush",
      "Final rush",
    ]);
    expect(difficulty(new Round().time).stage).toBe(0);
  });
  it("tightens timing and increases drift and hazard pressure throughout the round", () => {
    for (let remaining = 59; remaining >= 0; remaining--) {
      const before = difficulty(remaining + 1),
        now = difficulty(remaining);
      expect(now.interval).toBeLessThan(before.interval);
      expect(now.fallRate).toBeGreaterThan(before.fallRate);
      expect(now.flockSeconds).toBeLessThan(before.flockSeconds);
      expect(now.batChance).toBeGreaterThanOrEqual(before.batChance);
      expect(now.drift).toBeGreaterThan(before.drift);
    }
  });
  it("gives a safe start and separates bats even at maximum hazard rolls", () => {
    const round = new Round();
    let previous: Kind | undefined;
    let bats = 0;
    for (let i = 0; i < 1800; i++) {
      const kind = round.step(1 / 30, 390, 844, () => 0.999);
      if (!kind) continue;
      if (kind === "bat") {
        expect(round.time).toBeLessThanOrEqual(55);
        expect(previous).not.toBe("bat");
        bats++;
      }
      previous = kind;
    }
    expect(bats).toBeGreaterThan(0);
  });
  it("preserves the final rush combo window", () => {
    const round = new Round();
    round.time = 9;
    for (let i = 0; i < 180; i++) {
      round.step(1 / 30, 390, 844, () => 0.99);
      const trio = round.birds.filter((b) => b.formation);
      if ((trio[0]?.formation?.travel ?? 0) < 0.5) continue;
      const hits = round.slice({ x: 0, y: 422 }, { x: 390, y: 422 });
      expect(hits.map((hit) => hit.combo)).toEqual([1, 2, 3]);
      return;
    }
    throw Error("No late flock");
  });
});
