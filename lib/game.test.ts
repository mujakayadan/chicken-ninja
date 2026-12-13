import { type Kind, Round, species } from "./game";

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
    expect(round.slice(start, end).map((h) => h.value)).toEqual([10, 20, -25, 50]);
    expect(round.score).toBe(55);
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
    expect(round.score).toBe(-25);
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
    expect(new Set(flock).size).toBe(5);
  });
});
