import { describe, expect, it } from "vitest";
import { ASSESSMENT_BANKS, getAssessmentBankBySlug, getSanitizedBankForClient } from "@/lib/data/assessment-banks";
import { SEED_DISCIPLINE_TRACKS, SEED_LEARNING_MODULES, SEED_PROGRAMMES } from "@/lib/data/seed-data";
import { evaluateInterview, extractClaimsFromDocuments, generateInterviewTurn, getPersonasForMode, mayUseAi, redactPii } from "@/lib/ai/engine";
import { mimeFromName } from "@/lib/extract-text";
import { stageResults } from "@/lib/journey";
import { chooseStart, START_ACTIONS, START_WITH } from "@/lib/onboarding";
import { addDays, buildPlan, countdown, todayInLusaka } from "@/lib/plan";
import { DECKS } from "@/lib/practice/cards";
import { CODING_TASKS } from "@/lib/practice/coding";
import { SPEAKING_SETS } from "@/lib/practice/speaking";
import { practiceOrder } from "@/lib/practice/types";
import { calculateReadiness, latestPerBank } from "@/lib/readiness";
import { safeNextPath } from "@/lib/safe-path";
import { matchedPoints, scoreItem } from "@/lib/scoring";
import { buildSession } from "@/lib/session";
import { starterCheck } from "@/lib/starter-check";

const item = (bank: string, id: string) => getAssessmentBankBySlug(bank)!.items.find((i) => i.id === id)!;

describe("marking", () => {
  it("marks multiple choice, and never gives points for a blank", () => {
    const q = item("aptitude-numerical", "num-1");
    expect(scoreItem(q, { selectedIndex: 2 })).toMatchObject({ score: 1, isCorrect: true });
    expect(scoreItem(q, { selectedIndex: 0 }).score).toBe(0);
    expect(scoreItem(q).score).toBe(0);
  });
  it("gives one point each for best and worst", () => {
    const q = item("sjt-banking-compliance", "sjt-b1");
    expect(scoreItem(q, { bestIndex: 0, worstIndex: 3 }).score).toBe(2);
    expect(scoreItem(q, { bestIndex: 0, worstIndex: 1 })).toMatchObject({ score: 1, isCorrect: false });
  });
  it("gives nothing for a long answer about something else", () => {
    const q = item("tech-software-engineering", "tsw-4");
    expect(scoreItem(q, { textResponse: "I like football and music very much. ".repeat(20) }).score).toBe(0);
    const good = "I would store an idempotency key for every payment with a unique constraint in the database, inside one transaction, so a duplicate webhook is ignored. Failed work goes to a queue with backoff.";
    expect(scoreItem(q, { textResponse: good }).score).toBe(2);
  });
  it("matches from the start of a word", () => {
    expect(matchedPoints("beta metadata", ["eta"])).toEqual([]);
    expect(matchedPoints("Escalated it", ["escalat"])).toEqual(["escalat"]);
  });
});

describe("content", () => {
  it("never sends answers to the browser with the questions", () => {
    for (const bank of ASSESSMENT_BANKS) {
      expect(JSON.stringify(getSanitizedBankForClient(bank))).not.toMatch(/correctIndex|bestIndex|worstIndex|explanation|rubric/);
    }
  });
  it("has a valid answer for every question", () => {
    for (const { items } of ASSESSMENT_BANKS) for (const q of items) {
      if (q.itemType === "mcq") expect(q.options![q.correctIndex!], q.id).toBeTruthy();
      if (q.itemType === "sjt_best_worst") expect(q.bestIndex, q.id).not.toBe(q.worstIndex);
      if (q.options) expect(new Set(q.options).size).toBe(q.options.length);
    }
  });
  it("does not give the answer away by its length", () => {
    const questions = [
      ...ASSESSMENT_BANKS.flatMap((b) => b.items).filter((q) => q.itemType === "mcq").map((q) => ({ options: q.options!, correct: q.correctIndex! })),
      ...SEED_LEARNING_MODULES.flatMap((m) => m.lessons).map((l) => ({ options: l.quickCheck.options, correct: l.quickCheck.correctIndex })),
    ];
    for (const { options, correct } of questions) {
      const longestWrong = Math.max(...options.filter((_, i) => i !== correct).map((o) => o.length));
      if (options[correct].length > 12) expect(options[correct].length, options[correct]).toBeLessThanOrEqual(longestWrong * 1.4);
    }
  });
  it("uses each practice id once", () => {
    for (const ids of [SPEAKING_SETS.flatMap((s) => s.questions.map((q) => q.id)), DECKS.flatMap((d) => d.cards.map((c) => c.id)), CODING_TASKS.map((t) => t.id)]) {
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
  it("gives every field a full 15-minute session, every day of a month", () => {
    for (const track of SEED_DISCIPLINE_TRACKS) for (let day = 0; day < 31; day++) {
      const s = buildSession(track.slug, {}, day);
      expect(s.questions).toHaveLength(5);
      expect(new Set(s.questions.map((q) => q.id)).size).toBe(5);
      expect(s.cards).toHaveLength(5);
      expect(s.spoken.question).toBeTruthy();
      for (const q of s.questions) {
        const bankItem = ASSESSMENT_BANKS.flatMap((b) => b.items).find((i) => i.id === q.id);
        const check = SEED_LEARNING_MODULES.flatMap((m) => m.lessons).find((l) => l.slug === q.id)?.quickCheck;
        const right = bankItem ? bankItem.options![bankItem.correctIndex!] : check!.options[check!.correctIndex];
        expect(q.options[q.correctIndex]).toBe(right);
      }
    }
  });
  it("only calls AI allowed when an employer has said so", () => {
    expect(SEED_PROGRAMMES.filter((p) => p.aiWritingPolicy === "allowed")).toEqual([]);
    expect(SEED_PROGRAMMES.find((p) => p.slug.startsWith("kobold"))!.aiWritingPolicy).toBe("strictly_prohibited");
  });
});

describe("AI limits", () => {
  it("needs a signed-in person, never sees a statement, and stops at the hourly limit", () => {
    process.env.VERCEL = "1";
    expect(mayUseAi({ userId: undefined, mode: "panel" })).toBe(false);
    expect(mayUseAi({ userId: "a", mode: "statement_defence" })).toBe(false);
    const allowed = Array.from({ length: 70 }, () => mayUseAi({ userId: "a", mode: "panel" }, 1000)).filter(Boolean);
    expect(allowed).toHaveLength(60);
    expect(mayUseAi({ userId: "a", mode: "panel" }, 1000 + 3_600_001)).toBe(true);
    delete process.env.VERCEL;
  });
  it("removes personal details", () => {
    const clean = redactPii("me@site.com 123456/10/1 0977 123 456 +260 966 123456");
    expect(clean).not.toMatch(/site\.com|123456\/10|977 123|966 123/);
  });
  it("still works without AI", async () => {
    const discipline = SEED_DISCIPLINE_TRACKS[0];
    const base = { mode: "panel", difficulty: "graduate", discipline, personas: getPersonasForMode("panel"), claims: [], allowAi: false };
    const first = await generateInterviewTurn({ ...base, history: [] });
    expect(first).toMatchObject({ providerMode: "fallback", personaName: "Head of HR" });
    const result = await evaluateInterview({ ...base, history: [{ role: "candidate", personaName: "You", text: "I built a tool because 40 users waited 3 hours." }] });
    expect(result.evaluatorMode).toBe("fallback");
    expect(result.overallScore).toBeGreaterThan(0);
  });
});

describe("marking an interview without AI", () => {
  const mark = (texts: string[]) =>
    evaluateInterview({ mode: "screening", discipline: SEED_DISCIPLINE_TRACKS[2], allowAi: false, history: texts.map((text) => ({ role: "candidate" as const, personaName: "You", text })) });
  const good = "I built a stock system because 40 items went missing each month, and I checked it against the paper book for three weeks before anyone relied on it. If it had failed, I would have gone back to paper.";
  const other = "I chose text messages instead of an app, since half of the patients had no data. The risk was cost, so I sent one message for each visit and the wait fell from 3 hours to 1.";
  const third = "I made a mistake with the first import and lost two days of records. I told my supervisor that morning because she needed them, and I now test on a copy first.";
  it("gives nothing for empty talk", async () => {
    expect((await mark(["ok", "yes", "fine"])).overallScore).toBe(0);
    expect((await mark(Array.from({ length: 3 }, (_, i) => `Teamwork is very important and we always work hard together in every situation at work number ${"x".repeat(i + 1)}`))).overallScore).toBeLessThan(35);
  });
  it("does not let one good answer carry the rest, or count a repeat twice", async () => {
    const full = (await mark([good, other, third])).overallScore;
    expect(full).toBeGreaterThanOrEqual(85);
    expect((await mark([good, "ok", "yes"])).overallScore).toBeLessThan(55);
    expect((await mark([good, good, good])).overallScore).toBeLessThan(55);
  });
  it("does not ask for what the answers already have", async () => {
    const result = await mark([good, other, third]);
    expect(result.weaknesses.join(" ")).not.toMatch(/numbers|yourself/);
  });
});

describe("questions about a CV", () => {
  const cv = "Mwila Banda\nSOFTWARE ENGINEERING | WEB DEVELOPMENT\nLusaka | +260 970 000 000 | mwila@example.com\nEXPERIENCE\n• Built a stock system for a pharmacy in Kitwe and trained the staff who use it every\nday to count medicine.\n• Led a team of four students";
  it("joins wrapped lines, and skips headings and contact details", () => {
    const claims = extractClaimsFromDocuments({ cvText: cv });
    expect(claims.map((c) => c.excerpt)).toEqual([
      "Built a stock system for a pharmacy in Kitwe and trained the staff who use it every day to count medicine",
      "Led a team of four students",
    ]);
    expect(claims.every((c) => c.probeAngle.endsWith("?"))).toBe(true);
  });
  it("asks a different question each time", async () => {
    const claims = extractClaimsFromDocuments({ cvText: cv });
    const discipline = SEED_DISCIPLINE_TRACKS[2];
    const history: Array<{ role: "interviewer" | "candidate"; personaName: string; text: string }> = [];
    const asked = new Set<string>();
    for (let i = 0; i < 6; i++) {
      const turn = await generateInterviewTurn({ mode: "screening", difficulty: "graduate", discipline, personas: getPersonasForMode("screening"), claims, allowAi: false, history });
      asked.add(turn.reply);
      history.push({ role: "interviewer", personaName: "", text: turn.reply }, { role: "candidate", personaName: "", text: "word ".repeat(30) });
    }
    expect(asked.size).toBe(6);
  });
});

describe("dates and plans", () => {
  it("uses the day in Lusaka", () => {
    expect(todayInLusaka(new Date("2026-12-30T22:30:00Z"))).toBe("2026-12-31");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(countdown("2026-12-30", "2027-01-04")).toBe("5 days left");
    expect(countdown("2027-01-04", "2027-01-04")).toBe("Today");
    expect(countdown("2027-01-05", "2027-01-04")).toBe("Closed");
  });
  const base = { today: "2026-12-30", closesOn: "2027-01-04", interviewOn: null, submitted: false };
  it("ends one day early and keeps every task", () => {
    const plan = buildPlan({ ...base, remaining: ["CV", "Transcript", "Statement"] });
    expect(plan.map((s) => s.task).slice(0, 3)).toEqual(["CV", "Transcript", "Statement"]);
    expect(plan.at(-1)!.when).toBe("3 Jan 2027");
    expect(plan[0].when).toBe("30 Dec 2026");
  });
  it("copes with today, tomorrow, the past, and no date", () => {
    expect(buildPlan({ ...base, closesOn: "2026-12-30", remaining: ["CV"] }).every((s) => s.when === "Today")).toBe(true);
    expect(buildPlan({ ...base, closesOn: "2026-12-31", remaining: ["CV", "NRC"] }).every((s) => s.when === "30 Dec 2026")).toBe(true);
    expect(buildPlan({ ...base, closesOn: "2026-12-29", remaining: ["CV"] })[0].when).toBe("Closed");
    expect(buildPlan({ ...base, closesOn: null, remaining: ["CV"] })).toHaveLength(1);
  });
  it("plans for the interview once submitted", () => {
    const plan = (d: string) => buildPlan({ ...base, submitted: true, interviewOn: d, remaining: [] });
    expect(plan("2027-01-10").at(-1)!.when).toBe("10 Jan 2027");
    expect(plan("2026-12-31")).toHaveLength(2);
    expect(plan("2026-12-30")[0].when).toBe("Today");
  });
});

describe("readiness", () => {
  const empty = { documentTypes: [], attempts: [], interviews: [], lessonsDone: 0, practice: {} };
  const t = (bankSlug: string, category: string, accuracyPct: number, submittedAt = "2027-01-01T00:00:00.000Z") => ({ bankSlug, category, accuracyPct, submittedAt });
  it("starts empty", () => {
    expect(calculateReadiness(empty)).toMatchObject({ score: 0, coveragePct: 0, band: "Not started" });
  });
  it("does not call one perfect test ready", () => {
    expect(calculateReadiness({ ...empty, attempts: [t("a", "aptitude", 100)] })).toMatchObject({ score: 100, band: "Too early to say" });
  });
  it("counts four different documents, not four copies of a CV", () => {
    expect(calculateReadiness({ ...empty, documentTypes: ["cv", "cv", "cv", "cv"] }).pillars[0].score).toBe(25);
  });
  it("uses the latest try", () => {
    expect(latestPerBank([t("a", "aptitude", 90, "2027-01-02"), t("a", "aptitude", 20, "2027-01-01")])).toMatchObject([{ accuracyPct: 90 }]);
  });
  it("counts spoken answers, code and cards", () => {
    const r = calculateReadiness({ ...empty, practice: { speaking: { "you-1": 2, "you-2": 0 }, coding: { gaps: 2 }, card: { "mw-1": 2 } } });
    const score = (key: string) => r.pillars.find((p) => p.key === key)!.score;
    expect([score("interview"), score("technical"), score("learning")]).toEqual([10, 20, 3]);
  });
});

describe("practice runs", () => {
  const programme = SEED_PROGRAMMES.find((p) => p.slug === "idc-2027-junior-analyst")!;
  const stages = programme.stages.map((s) => ({ stageType: s.stageType, passMark: s.passBenchmarkPct }));
  const start = "2027-01-01T00:00:00.000Z";
  const later = "2027-01-02T00:00:00.000Z";
  const none = { documentTypes: [], ticked: [], attempts: [], interviews: [] };
  it("counts only what happens after the start", () => {
    const attempts = [{ bankSlug: "x", category: "aptitude", accuracyPct: 90, submittedAt: "2026-12-01T00:00:00.000Z" }];
    expect(stageResults(stages, programme, start, { ...none, attempts })[1].status).toBe("todo");
    expect(stageResults(stages, programme, start, { ...none, attempts: [{ ...attempts[0], submittedAt: later }] })[1]).toEqual({ status: "passed", score: 90 });
    expect(stageResults(stages, programme, start, { ...none, attempts: [{ ...attempts[0], accuracyPct: 40, submittedAt: later }] })[1].status).toBe("retry");
  });
  it("finishes when every step is passed", () => {
    const all = stageResults(stages, programme, start, {
      documentTypes: ["cv", "cover_letter", "transcript", "nrc_national_id"],
      ticked: [],
      attempts: ["aptitude", "psychometric_sjt"].map((category) => ({ bankSlug: "x", category, accuracyPct: 90, submittedAt: later })),
      interviews: ["screening", "final"].map((mode) => ({ mode, programmeSlug: programme.slug, overallScore: 90, completedAt: later })),
    });
    expect(all.every((s) => s.status === "passed")).toBe(true);
  });
});

describe("small things", () => {
  it("shows new and hard items first", () => {
    expect(practiceOrder([{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }], { a: 2, b: 0, c: 1 }).map((x) => x.id)).toEqual(["d", "b", "c", "a"]);
  });
  it("never redirects to another site", () => {
    for (const bad of ["@evil.com", "//evil.com", "https://evil.com", "/\\evil.com", null]) expect(safeNextPath(bad)).toBe("/dashboard");
    expect(safeNextPath("/reset/new?x=1")).toBe("/reset/new?x=1");
  });
  it("accepts only safe file types", () => {
    expect(mimeFromName("My CV.PDF")).toBe("application/pdf");
    expect(mimeFromName("cv.exe")).toBeNull();
    expect(mimeFromName("cv.html")).toBeNull();
  });
});

describe("setup", () => {
  it("gives every field six questions, two for each area, with the right answers", () => {
    for (const track of SEED_DISCIPLINE_TRACKS) {
      const check = starterCheck(track.slug);
      expect(check.map((q) => q.area).sort(), track.slug).toEqual(["field", "field", "numbers", "numbers", "reasoning", "reasoning"]);
      for (const q of check) {
        const source = ASSESSMENT_BANKS.flatMap((b) => b.items).find((i) => i.id === q.id)!;
        expect(q.options[q.correctIndex]).toBe(source.options![source.correctIndex!]);
      }
    }
  });
  const base = { worry: "unsure" as const, hasJob: true, papersLeft: 3, scores: {} };
  const all = { numbers: 2, reasoning: 2, field: 2 };
  it("puts a stated worry first", () => {
    expect(chooseStart({ ...base, worry: "documents" })).toBe("documents");
    expect(chooseStart({ ...base, worry: "interviews", scores: { ...all, numbers: 0 } })).toBe("speaking");
  });
  it("does not send people to a checklist that is finished or missing", () => {
    expect(chooseStart({ ...base, worry: "documents", papersLeft: 0 })).not.toBe("documents");
    expect(chooseStart({ ...base, worry: "documents", hasJob: false })).not.toBe("documents");
  });
  it("uses the check to choose between the tests", () => {
    expect(chooseStart({ ...base, worry: "tests", scores: { ...all, field: 0 } })).toBe("technical");
    expect(chooseStart({ ...base, worry: "tests", scores: { ...all, reasoning: 1 } })).toBe("aptitude");
    expect(chooseStart({ ...base, scores: all })).toBe("speaking");
    expect(chooseStart({ ...base, worry: "tests" })).toBe("aptitude");
  });
  it("has somewhere to go for every suggestion", () => {
    for (const s of START_WITH) expect(START_ACTIONS[s].href("x")).toMatch(/^\/[a-z]/);
  });
});
