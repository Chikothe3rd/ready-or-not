import { DECKS } from "./cards";
import { CODING_TASKS } from "./coding";
import { SPEAKING_SETS } from "./speaking";
import type { PracticeKind } from "./types";

const IDS: Record<PracticeKind, Set<string>> = {
  speaking: new Set(SPEAKING_SETS.flatMap((s) => s.questions.map((q) => q.id))),
  coding: new Set(CODING_TASKS.map((t) => t.id)),
  card: new Set(DECKS.flatMap((d) => d.cards.map((c) => c.id))),
};

export const isPracticeItem = (kind: PracticeKind, id: string) => IDS[kind].has(id);
