export const PRACTICE_KINDS = ["speaking", "coding", "card"] as const;
export type PracticeKind = (typeof PRACTICE_KINDS)[number];

/** 0 = hard or failed, 1 = okay, 2 = good, solved or known. */
export type PracticeResult = 0 | 1 | 2;
export type PracticeMap = Partial<Record<PracticeKind, Record<string, PracticeResult>>>;

/** New items first, then the ones that felt hard. Items that went well come last. */
export function practiceOrder<T extends { id: string }>(items: T[], results: Record<string, PracticeResult> = {}): T[] {
  const rank = (id: string) => (id in results ? [1, 2, 3][results[id]] : 0);
  return items.map((item, i) => ({ item, i })).sort((a, b) => rank(a.item.id) - rank(b.item.id) || a.i - b.i).map((x) => x.item);
}
