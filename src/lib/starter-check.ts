import type { QuickQuestion } from "@/components/question-check";
import { ASSESSMENT_BANKS } from "@/lib/data/assessment-banks";
import type { Area } from "@/lib/onboarding";
import { shuffleFor } from "@/lib/session";

export type StarterQuestion = QuickQuestion & { area: Area };

function pick(bankSlug: string, ids: string[] | number, area: Area): StarterQuestion[] {
  const items = ASSESSMENT_BANKS.find((b) => b.slug === bankSlug)?.items.filter((i) => i.itemType === "mcq") ?? [];
  const chosen = typeof ids === "number" ? items.slice(0, ids) : ids.flatMap((id) => items.find((i) => i.id === id) ?? []);
  return chosen.map((q, i) => {
    const options = shuffleFor(q.options!, i + bankSlug.length);
    return { id: q.id, area, prompt: q.prompt, stimulus: q.stimulus, options, correctIndex: options.indexOf(q.options![q.correctIndex!]), explanation: q.explanation };
  });
}

/** Six questions, about three minutes: two with numbers, two on reasoning, two from the person's field. */
export function starterCheck(discipline: string): StarterQuestion[] {
  const own = ASSESSMENT_BANKS.find((b) => b.category === "technical" && b.disciplineSlug === discipline);
  return [
    ...pick("aptitude-numerical", ["num-4", "num-2"], "numbers"),
    ...pick("aptitude-verbal", ["ver-2"], "reasoning"),
    ...pick("aptitude-logical", ["log-5"], "reasoning"),
    ...(own ? pick(own.slug, 2, "field") : []),
  ];
}
