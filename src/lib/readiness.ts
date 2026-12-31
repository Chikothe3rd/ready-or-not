import { TOTAL_LEARNING_LESSONS_COUNT } from "@/lib/data/seed-data";
import type { PracticeMap } from "@/lib/practice/types";

export interface ReadinessInput {
  documentTypes: string[];
  attempts: Array<{ bankSlug: string; category: string; accuracyPct: number; submittedAt: string }>;
  interviews: Array<{ overallScore: number; completedAt: string }>;
  lessonsDone: number;
  practice: PracticeMap;
}

export interface Pillar {
  key: string;
  label: string;
  weight: number;
  score: number | null;
  basis: string;
  href: string;
  cta: string;
}

export interface Readiness {
  score: number;
  coveragePct: number;
  band: string;
  pillars: Pillar[];
  next: Array<{ title: string; href: string; cta: string }>;
}

const CORE_DOCS = ["cv", "transcript", "degree_certificate", "nrc_national_id"];
/** Below this much coverage a band would be guesswork. */
export const MIN_COVERAGE = 55;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const FIRST_STEP: Record<string, string> = {
  application: "Get your documents ready",
  aptitude: "Take your first aptitude test",
  psychometric: "Take a workplace judgement test",
  technical: "Practice for your field",
  interview: "Answer a question aloud",
  learning: "Open a short lesson",
};

const avg = (v: number[]) => (v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null);

/** The latest try at each test counts, so practising again can only help you improve. */
export function latestPerBank<T extends { bankSlug: string; submittedAt: string }>(attempts: T[]): T[] {
  const latest = new Map<string, T>();
  for (const a of attempts) {
    const seen = latest.get(a.bankSlug);
    if (!seen || a.submittedAt > seen.submittedAt) latest.set(a.bankSlug, a);
  }
  return [...latest.values()];
}

export function calculateReadiness(input: ReadinessInput): Readiness {
  const latest = latestPerBank(input.attempts);
  const tests = (cats: string[]) => latest.filter((a) => cats.includes(a.category)).map((a) => a.accuracyPct);

  const have = new Set(input.documentTypes);
  const docs = CORE_DOCS.filter((d) => have.has(d)).length;

  const solved = Object.values(input.practice.coding ?? {}).filter((r) => r === 2).length;
  const technical = tests(["technical", "essay"]);
  // Five solved Python tasks count as one full technical result.
  if (solved) technical.push(Math.min(100, solved * 20));

  const recent = [...input.interviews]
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt))
    .slice(0, 3)
    .map((i) => i.overallScore);
  const spoken = Object.values(input.practice.speaking ?? {});
  // Ten spoken answers that felt "Good" count as one full interview result.
  if (spoken.length) recent.push(Math.min(100, spoken.reduce<number>((s, r) => s + r * 5, 0)));

  const known = Object.values(input.practice.card ?? {}).filter((r) => r === 2).length;
  const learnParts = [Math.round((input.lessonsDone / TOTAL_LEARNING_LESSONS_COUNT) * 100)];
  if (known) learnParts.push(Math.min(100, known * 5));

  const pillars: Pillar[] = [
    { key: "application", label: "Documents", weight: 15, score: docs ? Math.round((docs / CORE_DOCS.length) * 100) : null, basis: `${docs} of ${CORE_DOCS.length} core documents`, href: "/studio", cta: "Add documents" },
    { key: "aptitude", label: "Aptitude tests", weight: 20, score: avg(tests(["aptitude"])), basis: "Your latest try at each test", href: "/train/aptitude", cta: "Take a test" },
    { key: "psychometric", label: "Workplace judgement", weight: 15, score: avg(tests(["psychometric_sjt"])), basis: "Your latest try at each test", href: "/train/psychometric", cta: "Take a test" },
    { key: "technical", label: "Technical", weight: 20, score: avg(technical), basis: `Tests, plus ${plural(solved, "Python task")} solved`, href: "/train/technical", cta: "Practice" },
    { key: "interview", label: "Interviews", weight: 20, score: avg(recent), basis: `${plural(Math.min(3, input.interviews.length), "recent interview")}, plus ${plural(spoken.length, "spoken answer")}`, href: "/train/speaking", cta: "Answer aloud" },
    { key: "learning", label: "Learning", weight: 10, score: input.lessonsDone || known ? avg(learnParts) : null, basis: `${plural(input.lessonsDone, "lesson")}, ${plural(known, "card")} known`, href: "/learn", cta: "Open a lesson" },
  ];

  const done = pillars.filter((p) => p.score !== null);
  const coveragePct = done.reduce((s, p) => s + p.weight, 0);
  const score = coveragePct ? Math.round(done.reduce((s, p) => s + p.score! * p.weight, 0) / coveragePct) : 0;
  const band =
    coveragePct === 0 ? "Not started"
      : coveragePct < MIN_COVERAGE ? "Too early to say"
      : score >= 85 ? "Interview ready"
      : score >= 70 ? "Competitive"
      : score >= 50 ? "Getting there"
      : "Needs work";

  const next = pillars
    .filter((p) => p.score === null || p.score < 75)
    .sort((a, b) => (a.score ?? -1) - (b.score ?? -1) || b.weight - a.weight)
    .slice(0, 3)
    .map((p) => ({
      title: p.score === null ? FIRST_STEP[p.key] : `Raise ${p.label.toLowerCase()} from ${p.score}% to 75%`,
      href: p.href,
      cta: p.cta,
    }));

  return { score, coveragePct, band, pillars, next };
}
