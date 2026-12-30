export const START_WITH = ["documents", "aptitude", "technical", "speaking"] as const;
export type StartWith = (typeof START_WITH)[number];
export type Worry = "documents" | "tests" | "interviews" | "unsure";
export type Area = "numbers" | "reasoning" | "field";

/** What to do first. A stated worry comes before the check, which decides only between the tests. */
export function chooseStart(opts: { worry: Worry; hasJob: boolean; papersLeft: number; scores: Partial<Record<Area, number>> }): StartWith {
  const { worry, hasJob, papersLeft, scores } = opts;
  if (worry === "documents" && hasJob && papersLeft > 0) return "documents";
  if (worry === "interviews") return "speaking";
  const aptitude = Math.min(scores.numbers ?? 2, scores.reasoning ?? 2);
  const field = scores.field ?? 2;
  if (Object.keys(scores).length) {
    if (field < aptitude) return "technical";
    if (aptitude < 2) return "aptitude";
    // Everything right: the tests are not the weak spot.
    return worry === "tests" ? "aptitude" : "speaking";
  }
  return worry === "unsure" ? "speaking" : "aptitude";
}

export const START_ACTIONS: Record<StartWith, { title: string; why: string; cta: string; href: (job?: string) => string }> = {
  documents: { title: "Get your papers ready", why: "They take the longest, because other people issue them.", cta: "Open my checklist", href: (job) => (job ? `/applications/${job}` : "/applications") },
  aptitude: { title: "Take an aptitude test", why: "Many employers use one early, and speed comes with practice.", cta: "Take a test", href: () => "/train/aptitude" },
  technical: { title: "Take the test for your field", why: "A few basics are worth going over before an interview.", cta: "Take a test", href: () => "/train/technical" },
  speaking: { title: "Answer one question aloud", why: "Knowing an answer and saying it well are different skills.", cta: "Start speaking", href: () => "/train/speaking" },
};
