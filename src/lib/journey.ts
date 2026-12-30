import type { Programme } from "@/lib/types";

export interface JourneyEvidence {
  documentTypes: string[];
  /** Checklist items the person ticked for this programme. */
  ticked: string[];
  attempts: Array<{ bankSlug: string; category: string; accuracyPct: number; submittedAt: string }>;
  interviews: Array<{ mode: string; programmeSlug?: string; overallScore: number; completedAt: string }>;
}

export type StageStatus = "todo" | "passed" | "retry";

/** Which stored document satisfies a requirement. */
export const REQUIREMENT_DOCS: Record<string, string[]> = {
  cv: ["cv"],
  cover_letter: ["cover_letter"],
  transcript: ["transcript"],
  degree_certificate: ["degree_certificate"],
  grade_12_certificate: ["grade_12_certificate"],
  nrc: ["nrc_national_id"],
  qualifications: ["transcript", "degree_certificate"],
};

export function requirementDone(code: string, documentTypes: string[], ticked: string[]): boolean {
  return ticked.includes(code) || (REQUIREMENT_DOCS[code] ?? []).some((d) => documentTypes.includes(d));
}

const TESTS: Record<string, string[]> = {
  written_test: ["aptitude"],
  aptitude: ["aptitude"],
  open_day: ["psychometric_sjt"],
  psychometric: ["psychometric_sjt"],
  technical: ["technical"],
};

const INTERVIEWS: Record<string, string> = {
  screening_interview: "screening",
  panel_interview: "panel",
  final_interview: "final",
  statement_defence: "statement_defence",
};

/** Works out each stage from what the person has really done since the run started. */
export function stageResults(
  stages: Array<{ stageType: string; passMark: number }>,
  programme: Programme | null,
  startedAt: string,
  e: JourneyEvidence
): Array<{ status: StageStatus; score: number | null }> {
  const results = stages.map(({ stageType, passMark }) => {
    const best = (scores: number[]) => {
      if (!scores.length) return { status: "todo" as StageStatus, score: null };
      const score = Math.max(...scores);
      return { status: (score >= passMark ? "passed" : "retry") as StageStatus, score };
    };

    if (stageType === "application") {
      const needed = (programme?.requirements ?? [{ code: "cv" }])
        .map((r) => r.code)
        .filter((c) => c in REQUIREMENT_DOCS);
      const done = needed.filter((c) => requirementDone(c, e.documentTypes, e.ticked)).length;
      return done === needed.length
        ? { status: "passed" as StageStatus, score: 100 }
        : { status: "todo" as StageStatus, score: null };
    }
    if (stageType === "essay") {
      const statement = programme?.requirements.some((r) => r.code === "personal_statement");
      if (statement) {
        return e.ticked.includes("personal_statement")
          ? { status: "passed" as StageStatus, score: null }
          : { status: "todo" as StageStatus, score: null };
      }
      return best(e.attempts.filter((a) => a.category === "essay" && a.submittedAt >= startedAt).map((a) => a.accuracyPct));
    }
    if (stageType in TESTS) {
      return best(
        e.attempts.filter((a) => TESTS[stageType].includes(a.category) && a.submittedAt >= startedAt).map((a) => a.accuracyPct)
      );
    }
    if (stageType in INTERVIEWS) {
      return best(
        e.interviews
          .filter((i) => i.mode === INTERVIEWS[stageType] && i.completedAt >= startedAt && (!programme || !i.programmeSlug || i.programmeSlug === programme.slug))
          .map((i) => i.overallScore)
      );
    }
    return { status: "todo" as StageStatus, score: null };
  });

  // The closing review is finished when everything before it is.
  return results.map((r, i) =>
    stages[i].stageType === "offer"
      ? { status: results.every((o, j) => j === i || o.status === "passed") ? "passed" : "todo", score: null }
      : r
  );
}
