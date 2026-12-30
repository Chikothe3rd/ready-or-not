import type { QuickQuestion } from "@/components/question-check";
import { ASSESSMENT_BANKS } from "@/lib/data/assessment-banks";
import { SEED_LEARNING_MODULES } from "@/lib/data/seed-data";
import { DECKS, type Card } from "./practice/cards";
import { setsFor, type SpeakingQuestion } from "./practice/speaking";
import { practiceOrder, type PracticeMap } from "./practice/types";

export interface DailySession {
  questions: QuickQuestion[];
  spoken: SpeakingQuestion;
  cards: Card[];
}

/** Same day, same order. A new day gives a new order. */
export function shuffleFor<T>(items: T[], seed: number): T[] {
  const out = [...items];
  let s = (seed * 2654435761) >>> 0;
  for (let i = out.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((s / 2 ** 32) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Five quick questions, one spoken answer and five cards, about 15 minutes. */
export function buildSession(discipline: string, practice: PracticeMap, day: number): DailySession {
  const own: QuickQuestion[] = [];
  const aptitude: QuickQuestion[] = [];
  for (const bank of ASSESSMENT_BANKS) {
    const target = bank.category === "aptitude" ? aptitude : bank.disciplineSlug === discipline && bank.category === "technical" ? own : null;
    if (!target) continue;
    for (const item of bank.items) {
      if (item.itemType !== "mcq" || !item.options || item.correctIndex === undefined) continue;
      target.push({ id: item.id, prompt: item.prompt, stimulus: item.stimulus, options: item.options, correctIndex: item.correctIndex, explanation: item.explanation });
    }
  }
  for (const lesson of SEED_LEARNING_MODULES.filter((m) => m.disciplineTrackSlug === discipline).flatMap((m) => m.lessons)) {
    own.push({ id: lesson.slug, prompt: lesson.quickCheck.question, options: lesson.quickCheck.options, correctIndex: lesson.quickCheck.correctIndex, explanation: lesson.quickCheck.explanation });
  }

  const picked = [...shuffleFor(own, day).slice(0, 2), ...shuffleFor(aptitude, day).slice(0, 3)].map((q, i) => {
    const options = shuffleFor(q.options, day + i + 1);
    return { ...q, options, correctIndex: options.indexOf(q.options[q.correctIndex]) };
  });

  const spoken = setsFor(discipline).filter((s) => s.id !== "project").flatMap((s) => s.questions);
  const cards = DECKS.filter((d) => d.disciplines.includes(discipline)).flatMap((d) => d.cards);
  return {
    questions: picked,
    spoken: practiceOrder(shuffleFor(spoken, day), practice.speaking)[0],
    cards: practiceOrder(shuffleFor(cards, day), practice.card).slice(0, 5),
  };
}
