import type { AssessmentItemDef } from "@/lib/data/assessment-banks";

export interface Answer {
  selectedIndex?: number;
  bestIndex?: number;
  worstIndex?: number;
  textResponse?: string;
}

/** Below this many words there is not enough written to compare with the points. */
export const MIN_WORDS = 25;

export function wordCount(text: string): number {
  const t = text.trim();
  return t ? t.split(/\s+/).length : 0;
}

/** Which rubric words appear, matched from the start of a word ("eta" is not in "beta"). */
export function matchedPoints(text: string, points: string[]): string[] {
  return points.filter((p) =>
    new RegExp(`\\b${p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i").test(text)
  );
}

export function scoreItem(item: AssessmentItemDef, answer: Answer = {}) {
  let score = 0;
  let points: { hit: string[]; missed: string[] } | undefined;

  if (item.itemType === "mcq") {
    if (answer.selectedIndex !== undefined && answer.selectedIndex === item.correctIndex) {
      score = item.maxScore;
    }
  } else if (item.itemType === "sjt_best_worst") {
    if (answer.bestIndex !== undefined && answer.bestIndex === item.bestIndex) score += 1;
    if (answer.worstIndex !== undefined && answer.worstIndex === item.worstIndex) score += 1;
  } else {
    const text = answer.textResponse ?? "";
    const all = item.rubricKeywords ?? [];
    const hit = matchedPoints(text, all);
    points = { hit, missed: all.filter((p) => !hit.includes(p)) };
    // Mentioning half of the listed ideas earns full marks. Length alone earns nothing.
    const needed = Math.max(1, Math.ceil(all.length / 2));
    if (wordCount(text) >= MIN_WORDS) {
      score = Number((Math.min(1, hit.length / needed) * item.maxScore).toFixed(1));
    }
  }

  return { score, isCorrect: score >= item.maxScore * 0.7, points };
}
