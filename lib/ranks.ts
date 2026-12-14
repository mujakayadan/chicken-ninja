export type Entry = { name: string; score: number; combo: number; birds: number };
export function parseEntry(value: unknown): Entry | null {
  if (!value || typeof value !== "object") return null;
  const { name, score, combo, birds } = value as Entry;
  if (typeof name !== "string" || !/^[A-Z0-9]{3}$/.test(name)) return null;
  if (
    ![score, combo, birds].every(Number.isSafeInteger) ||
    birds < 1 ||
    birds > 210 ||
    combo < 1 ||
    combo > birds
  )
    return null;
  if (score <= 0 || score % 5 !== 0 || score > birds * (50 + 2.5 * (combo - 1))) return null;
  return { name, score, combo, birds };
}
export function rank(entries: Entry[]) {
  return [...entries]
    .sort((a, b) => b.score - a.score || b.combo - a.combo || b.birds - a.birds)
    .slice(0, 10);
}
export function readEntries(value: unknown) {
  if (!Array.isArray(value)) return [];
  return rank(value.map(parseEntry).filter((row): row is Entry => !!row));
}
export function personalScores() {
  try {
    return readEntries(JSON.parse(localStorage.getItem("dojo-scores") ?? "[]"));
  } catch {
    return [];
  }
}
export function savePersonal(entry: Entry) {
  const entries = rank([...personalScores(), entry]);
  try {
    localStorage.setItem("dojo-scores", JSON.stringify(entries));
  } catch {
    /* Keep this round in memory if storage is disabled. */
  }
  return entries;
}
