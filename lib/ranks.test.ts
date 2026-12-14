import { parseEntry, personalScores, rank, savePersonal } from "./ranks";

const entry = { name: "EGG", score: 55, birds: 3, combo: 2 };
it("keeps ten results and breaks ties by combo then birds", () => {
  const rows = Array.from({ length: 12 }, (_, i) => ({ ...entry, score: 5 * i }));
  const tied = { ...entry, combo: 3 };
  const result = rank([...rows, tied]);
  expect(result).toHaveLength(10);
  expect(result[0]).toEqual(tied);
  expect(result.at(-1)?.score).toBe(15);
});
it("keeps only expected score fields", () => {
  expect(parseEntry({ ...entry, extra: true })).toEqual(entry);
  for (const invalid of [
    { score: 99999 },
    { score: 3 },
    { combo: 4 },
    { name: "A B" },
    { birds: -1 },
    { score: 0 },
  ]) {
    expect(parseEntry({ ...entry, ...invalid })).toBeNull();
  }
});
it("recovers from malformed local storage", () => {
  localStorage.setItem("dojo-scores", "bad");
  expect(personalScores()).toEqual([]);
  savePersonal(entry);
  expect(personalScores()).toEqual([entry]);
});
