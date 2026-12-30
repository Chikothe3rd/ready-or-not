import { generateText, Output } from "ai";
import { z } from "zod";
import type { AiWritingPolicy, DisciplineTrack, Programme } from "@/lib/types";

export interface ExtractedClaim {
  id: string;
  excerpt: string;
  source: "cv" | "cover_letter" | "statement";
  theme: "project" | "metric" | "motivation" | "technical" | "leadership";
  probeAngle: string;
}

export interface InterviewTurnItem {
  role: "interviewer" | "candidate";
  personaName: string;
  text: string;
}

export interface InterviewEvaluationResult {
  overallScore: number;
  evaluatorMode: "gateway" | "fallback";
  modelId: string;
  axisScores: {
    authenticityOwnership: number;
    firstPrinciplesReasoning: number;
    technicalAccuracy: number;
    adaptabilityUnderPushback: number;
    communicationClarity: number;
  };
  evidenceQuotes: string[];
  strengths: string[];
  weaknesses: string[];
  summaryFeedback: string;
}

/** On Vercel the gateway signs in by itself. The OIDC token is in a request header there, not in the environment. */
export function isAiGatewayAvailable(): boolean {
  return Boolean(
    process.env.AI_GATEWAY_API_KEY?.trim() ||
      process.env.VERCEL_OIDC_TOKEN?.trim() ||
      process.env.VERCEL === "1"
  );
}

const recentCalls = new Map<string, number[]>();
const AI_CALLS_PER_HOUR = 60;

/**
 * AI calls cost the owner money, so they need a signed-in person and stay under an hourly limit.
 * Practice on a personal statement never uses AI, whoever the employer is.
 */
export function mayUseAi(opts: { userId?: string; mode?: string }, now = Date.now()): boolean {
  if (!opts.userId || opts.mode === "statement_defence" || !isAiGatewayAvailable()) return false;
  const calls = (recentCalls.get(opts.userId) ?? []).filter((t) => now - t < 3_600_000);
  if (calls.length >= AI_CALLS_PER_HOUR) return false;
  recentCalls.set(opts.userId, [...calls, now]);
  return true;
}

/** Strip direct PII (email, phone, NRC digits) before calling external AI models. */
export function redactPii(text: string): string {
  return text
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[EMAIL_REDACTED]")
    .replace(/\b\d{6}\/\d{2}\/\d{1}\b/g, "[NRC_REDACTED]")
    .replace(/(?:\+?260|\b0)[\s-]?[79]\d(?:[\s-]?\d){7}\b/g, "[PHONE_REDACTED]")
    .slice(0, 6000);
}

export interface Persona {
  role: string;
  focus: string;
}

export function getPersonasForMode(mode: string, programme?: Programme | null): Persona[] {
  if (mode === "panel") {
    return [
      { role: "Head of HR", focus: "Motivation, integrity, teamwork, and long-term fit" },
      { role: "Hiring manager", focus: "Execution under pressure, priorities, and results" },
      { role: "Technical lead", focus: "Reasoning from basics, trade-offs, and depth behind the CV" },
    ];
  }
  if (mode === "final") {
    return [{
      role: programme?.slug === "access-bank-zambia-eltp" ? "Head of HR" : "Senior manager",
      focus: "Clear thinking, ethics, motivation, and calm under pressure",
    }];
  }
  if (mode === "statement_defence") {
    return [{ role: "Interviewer", focus: "Claims, decisions, failures, and the limits of AI" }];
  }
  if (mode === "technical") {
    return [{ role: "Technical interviewer", focus: "Accuracy, sensible estimates, and design trade-offs" }];
  }
  return [{ role: "Recruiter", focus: "Clear background, fit with the CV, motivation, and structured answers" }];
}

const ACTION = /\b(built|build|designed|led|implemented|analy[sz]ed|reduced|increased|launched|automated|managed|developed|created|improved|deployed|tested|trained|supported|organi[sz]ed|wrote|ran|maintained|delivered|coordinated|researched|taught|fixed|migrated|integrated|sold|raised|won)\b/i;
const CONTACT = /[|@]|https?:|www\.|\.com\b|(?:\d[\s-]?){8,}/i;

/** Joins lines that a PDF wrapped in the middle of a sentence, then splits into sentences. */
export function toSentences(text: string): string[] {
  const blocks: string[] = [];
  for (const raw of text.split(/\n+/)) {
    const line = raw.trim();
    if (!line) continue;
    const bullet = /^[•●▪◦*–-]\s*/.test(line);
    const clean = line.replace(/^[•●▪◦*–-]\s*/, "");
    const last = blocks.at(-1);
    const wrapped = last !== undefined && !bullet && !/[.!?:]$/.test(last) && (last.length > 60 || /^[a-z]/.test(clean));
    if (wrapped) blocks[blocks.length - 1] = `${last} ${clean}`;
    else blocks.push(clean);
  }
  return blocks.flatMap((b) => b.split(/(?<=[.!?])\s+(?=[A-Z])/)).map((x) => x.trim());
}

const PROBES: Record<ExtractedClaim["theme"], string[]> = {
  metric: ["How was that number measured, and how much of it was your work?", "What was the number before you started?"],
  technical: ["What simpler option did you consider, and why didn’t you choose it?", "What would break first if it had ten times more use?"],
  leadership: ["What did someone in the group disagree with, and what did you do?", "What would the others say you did badly?"],
  motivation: ["What have you done that shows this, apart from saying it?", "When was this hard to keep up?"],
  project: ["What did you do yourself, and what did others do?", "How do you know that it worked?"],
};

/** Finds things the person says they did. Headings and contact details are never questions. */
export function extractClaimsFromDocuments(input: { cvText?: string; coverLetterText?: string; statementText?: string }): ExtractedClaim[] {
  const sources: Array<[string | undefined, ExtractedClaim["source"]]> = [
    [input.statementText, "statement"],
    [input.cvText, "cv"],
    [input.coverLetterText, "cover_letter"],
  ];
  const found: Array<Omit<ExtractedClaim, "id" | "probeAngle">> = [];
  for (const [text, source] of sources) {
    if (!text) continue;
    for (const sentence of toSentences(text)) {
      const isStatement = source !== "cv" && /\b(I|my)\b/.test(sentence);
      if (sentence.split(/\s+/).length < 5 || sentence.length > 320 || CONTACT.test(sentence)) continue;
      if (!ACTION.test(sentence) && !isStatement) continue;
      const theme: ExtractedClaim["theme"] =
        /\d+(?:\.\d+)?\s?%|\bZMW\s?\d|\bK\d{3,}|\$\d|\b\d+ (?:users|people|students|customers|hours|farmers|members)/i.test(sentence) ? "metric"
          : /\b(led|managed|team|coordinated|organi[sz]ed)\b/i.test(sentence) ? "leadership"
          : /\b(API|SQL|Python|Java|JavaScript|React|database|software|system|app|application|network|model|website|code)\b/i.test(sentence) ? "technical"
          : /\b(want|passion|motivat|dream|because I)\w*/i.test(sentence) ? "motivation"
          : "project";
      const excerpt = sentence.length > 160 ? `${sentence.slice(0, 160).replace(/\s+\S*$/, "")}…` : sentence.replace(/[.;,]+$/, "");
      if (!found.some((f) => f.excerpt === excerpt)) found.push({ excerpt, source, theme });
    }
  }
  const used: Record<string, number> = {};
  return found.slice(0, 6).map((c, i) => {
    const n = used[c.theme] ?? 0;
    used[c.theme] = n + 1;
    return { ...c, id: `claim-${i + 1}`, probeAngle: PROBES[c.theme][n % PROBES[c.theme].length] };
  });
}

export async function generateInterviewTurn(input: {
  mode: string;
  difficulty: string;
  discipline: DisciplineTrack;
  programme?: Programme | null;
  personas: Persona[];
  cvText?: string;
  coverLetterText?: string;
  claims: ExtractedClaim[];
  allowAi: boolean;
  history: InterviewTurnItem[];
}): Promise<{
  reply: string;
  personaName: string;
  claimRefId: string | null;
  providerMode: "gateway" | "fallback";
}> {
  const interviewerTurnsCount = input.history.filter(
    (t) => t.role === "interviewer"
  ).length;
  const persona = input.personas[interviewerTurnsCount % input.personas.length];
  const targetClaim =
    input.claims.length > 0
      ? input.claims[interviewerTurnsCount % input.claims.length]
      : null;

  if (input.allowAi) {
    try {
      const transcript = redactPii(
        input.history.slice(-10).map((t) => `${t.personaName}: ${t.text}`).join("\n").slice(-6000)
      );

      const systemPrompt = [
        `You are the ${persona.role}, conducting a realistic ${input.difficulty}-level ${input.mode.replaceAll("_", " ")} interview.`,
        `Candidate discipline: ${input.discipline.name}. Focus: ${input.discipline.interviewFocus.emphasis}.`,
        input.programme
          ? `Target employer context (practice simulation): ${input.programme.organisation.name} — ${input.programme.title}.`
          : "Standalone targeted graduate interview simulation.",
        `Your probing focus: ${persona.focus}.`,
        "Rules: Ask EXACTLY ONE sharp, concise question (max 3 sentences). Do NOT flatter or give away ideal answers. If the candidate's last answer was vague, memorized, or lacked numbers, challenge them directly.",
        input.cvText ? `Attached CV excerpt:\n${redactPii(input.cvText).slice(0, 1800)}` : "",
        input.coverLetterText
          ? `Attached Cover Letter excerpt:\n${redactPii(input.coverLetterText).slice(0, 1200)}`
          : "",
      ]
        .filter(Boolean)
        .join("\n\n");

      const { text } = await generateText({
        model: "google/gemini-2.5-flash",
        system: systemPrompt,
        prompt:
          input.history.length === 0
            ? targetClaim
              ? `Open the interview warmly but rigorously by referencing this specific claim from their ${targetClaim.source}: "${redactPii(targetClaim.excerpt)}". Probe angle: ${targetClaim.probeAngle}`
              : `Open the interview briefly and ask your first discipline-tailored question for ${input.discipline.name}.`
            : `Interview transcript so far:\n${transcript}\n\nRespond as the ${persona.role} with one sharp follow-up question${targetClaim ? ` (consider probing: "${redactPii(targetClaim.excerpt)}")` : ""}.`,
      });

      if (text && text.trim().length > 10) {
        return {
          reply: text.trim(),
          personaName: persona.role,
          claimRefId: targetClaim?.id ?? null,
          providerMode: "gateway",
        };
      }
    } catch {
      // Gracefully drop into deterministic fallback
    }
  }

  // Deterministic Smart Interview Fallback
  const lastCandidate = [...input.history]
    .reverse()
    .find((t) => t.role === "candidate");
  const lastWords = lastCandidate
    ? lastCandidate.text.trim().split(/\s+/).length
    : 0;

  const from = targetClaim ? { cv: "Your CV", cover_letter: "Your letter", statement: "Your statement" }[targetClaim.source] : "";
  const general = [
    "Tell me about a problem you solved recently. What was the hardest decision?",
    input.discipline.interviewFocus.sampleAngle || "What are you best at in your field, and how do you know?",
    "Imagine that plan fails halfway, with the deadline close. How do you find out why, and who do you tell?",
    "Tell me about feedback that was hard to hear. What did you change?",
    "Fifty other graduates want this job. What have you done that they may not have?",
    "What would you want to learn in your first three months here?",
  ];

  let reply: string;
  if (interviewerTurnsCount === 0) {
    reply = targetClaim
      ? `Thank you for coming in. ${from} says: “${targetClaim.excerpt}”. ${targetClaim.probeAngle}`
      : input.programme
        ? `Thank you for coming in. Why ${input.programme.organisation.name}, and what have you done that prepares you for it?`
        : `Thank you for coming in. ${general[0]}`;
  } else if (lastWords < 18) {
    reply = "That was short. What exactly did you do, what did you decide against, and what was the result?";
  } else if (targetClaim && interviewerTurnsCount < input.claims.length && interviewerTurnsCount % 2 === 0) {
    reply = `Another line from ${from.toLowerCase().replace("cv", "CV")}: “${targetClaim.excerpt}”. ${targetClaim.probeAngle}`;
  } else if (interviewerTurnsCount === 3 && input.programme?.slug === "kobold-metals-2027-internship") {
    reply = "Where would you not trust AI with drilling data, and what would you want a person to check before money is spent?";
  } else {
    reply = general[interviewerTurnsCount % general.length];
  }

  return {
    reply,
    personaName: persona.role,
    claimRefId: targetClaim?.id ?? null,
    providerMode: "fallback",
  };
}

const EvalSchema = z.object({
  authenticityOwnership: z.number().min(0).max(4),
  firstPrinciplesReasoning: z.number().min(0).max(4),
  technicalAccuracy: z.number().min(0).max(4),
  adaptabilityUnderPushback: z.number().min(0).max(4),
  communicationClarity: z.number().min(0).max(4),
  evidenceQuotes: z.array(z.string()).max(4),
  strengths: z.array(z.string()).min(1).max(4),
  weaknesses: z.array(z.string()).min(1).max(4),
  summaryFeedback: z.string(),
});

export async function evaluateInterview(input: {
  mode: string;
  discipline: DisciplineTrack;
  programme?: Programme | null;
  cvText?: string;
  allowAi: boolean;
  history: InterviewTurnItem[];
}): Promise<InterviewEvaluationResult> {
  const candidateTurns = input.history.filter((t) => t.role === "candidate");

  if (input.allowAi && candidateTurns.length > 0) {
    try {
      const transcript = input.history
        .map((t) => `${t.personaName}: ${t.text}`)
        .join("\n");

      const { output } = await generateText({
        model: "google/gemini-2.5-pro",
        output: Output.object({ schema: EvalSchema }),
        system: [
          "You are a strict, fair graduate recruitment assessor grading a candidate on a 5-axis rubric (0–4 integers/halves each).",
          "Anchor strictly to evidence in the transcript and CV alignment. Never penalise Zambian English idioms or university name.",
          "Include 1–3 verbatim short quotes from the candidate's own answers in evidenceQuotes.",
        ].join(" "),
        prompt: `Discipline: ${input.discipline.name}\nMode: ${input.mode}\nTarget Employer: ${input.programme?.organisation.name ?? "Standalone"}\nCV Context:\n${redactPii(input.cvText ?? "(none attached)").slice(0, 1500)}\n\nTranscript:\n${redactPii(transcript)}`,
      });

      const sum =
        output.authenticityOwnership +
        output.firstPrinciplesReasoning +
        output.technicalAccuracy +
        output.adaptabilityUnderPushback +
        output.communicationClarity;

      return {
        overallScore: Math.round((sum / 20) * 100),
        evaluatorMode: "gateway",
        modelId: "google/gemini-2.5-pro",
        axisScores: {
          authenticityOwnership: output.authenticityOwnership,
          firstPrinciplesReasoning: output.firstPrinciplesReasoning,
          technicalAccuracy: output.technicalAccuracy,
          adaptabilityUnderPushback: output.adaptabilityUnderPushback,
          communicationClarity: output.communicationClarity,
        },
        evidenceQuotes: output.evidenceQuotes,
        strengths: output.strengths,
        weaknesses: output.weaknesses,
        summaryFeedback: output.summaryFeedback,
      };
    } catch {
      // Drop to deterministic fallback
    }
  }

  // Deterministic Anchored Rubric Scorer
  const allText = candidateTurns.map((t) => t.text).join(" ");
  const words = allText.trim() ? allText.trim().split(/\s+/).length : 0;
  const avgWordsPerTurn =
    candidateTurns.length > 0 ? words / candidateTurns.length : 0;
  const hasOwnership = /\b(i built|i led|i decided|i designed|i analyzed|i analysed|my role|i owned|i chose)\b/i.test(allText);
  const hasMetrics = /\d+%|\bZMW\b|\b\d+\s?(users|customers|hours|days|units|rows|million|k)\b/i.test(allText);
  const hasReasoning = /\b(because|therefore|trade-off|tradeoff|however|risk|alternative|constraint|instead|data)\b/i.test(allText);
  const hasAdaptation = /\b(if|would|re-check|revise|learn|mistake|monitor|mitigate|fallback|verify)\b/i.test(allText);
  const compMatches = input.discipline.competencies.filter((c) =>
    allText.toLowerCase().includes(c.split(" ")[0].toLowerCase())
  ).length;

  const authenticityOwnership = Math.min(
    4,
    (candidateTurns.length > 0 ? 1.5 : 0) + (hasOwnership ? 1.5 : 0.4) + (hasMetrics ? 1 : 0.2)
  );
  const firstPrinciplesReasoning = Math.min(
    4,
    (candidateTurns.length > 0 ? 1.2 : 0) + (hasReasoning ? 2 : 0.5) + (avgWordsPerTurn >= 35 ? 0.8 : 0.2)
  );
  const technicalAccuracy = Math.min(
    4,
    (candidateTurns.length > 0 ? 1.4 : 0) + Math.min(1.6, compMatches * 0.7) + (hasMetrics ? 1 : 0.2)
  );
  const adaptabilityUnderPushback = Math.min(
    4,
    (candidateTurns.length >= 2 ? 1.5 : 0.8) + (hasAdaptation ? 1.8 : 0.4) + (candidateTurns.length >= 4 ? 0.7 : 0.2)
  );
  const communicationClarity = Math.min(
    4,
    avgWordsPerTurn >= 28 && avgWordsPerTurn <= 140
      ? 3.4
      : avgWordsPerTurn >= 15
        ? 2.4
        : candidateTurns.length > 0
          ? 1.5
          : 0
  );

  const axisScores = {
    authenticityOwnership: Number(authenticityOwnership.toFixed(1)),
    firstPrinciplesReasoning: Number(firstPrinciplesReasoning.toFixed(1)),
    technicalAccuracy: Number(technicalAccuracy.toFixed(1)),
    adaptabilityUnderPushback: Number(adaptabilityUnderPushback.toFixed(1)),
    communicationClarity: Number(communicationClarity.toFixed(1)),
  };

  const total =
    axisScores.authenticityOwnership +
    axisScores.firstPrinciplesReasoning +
    axisScores.technicalAccuracy +
    axisScores.adaptabilityUnderPushback +
    axisScores.communicationClarity;

  const evidenceQuotes = candidateTurns
    .slice(0, 3)
    .map((t) => `"${t.text.slice(0, 140)}${t.text.length > 140 ? "…" : ""}"`);

  const strengths: string[] = [];
  if (hasOwnership) strengths.push("You said what you did yourself.");
  if (hasMetrics) strengths.push("You used real numbers.");
  if (hasReasoning) strengths.push("You gave reasons and trade-offs.");
  if (strengths.length === 0) {
    strengths.push("You finished the interview and answered the follow-up questions.");
  }

  const weaknesses: string[] = [];
  if (!hasMetrics) weaknesses.push("Add a real number, such as a size, a time or an amount in kwacha.");
  if (!hasOwnership) weaknesses.push("Say what you did yourself, not only what “we” did.");
  if (!hasAdaptation) weaknesses.push("Say what could go wrong and what you would change.");
  if (avgWordsPerTurn < 25) weaknesses.push("Say more: the situation, what you did, and the result, in 45 to 90 words.");
  if (weaknesses.length === 0) {
    weaknesses.push("Try the same questions aloud with a two-minute timer.");
  }

  return {
    overallScore: Math.round((total / 20) * 100),
    evaluatorMode: "fallback",
    modelId: "deterministic-rubric-v1",
    axisScores,
    evidenceQuotes,
    strengths,
    weaknesses,
    summaryFeedback:
      candidateTurns.length === 0
        ? "No candidate answers were recorded yet. Answer at least 3 turns for a reliable readiness grade."
        : `This is a simple check of ${candidateTurns.length} answer${candidateTurns.length === 1 ? "" : "s"}, about ${Math.round(avgWordsPerTurn)} words each. It looks for numbers, reasons and what you did yourself. It cannot tell whether an answer is true or good, so ask a person to listen too.`,
  };
}

export async function generateWritingFeedback(input: {
  policy: AiWritingPolicy;
  mode: "feedback" | "draft";
  content: string;
  programmeTitle: string;
  disciplineName: string;
  allowAi: boolean;
}): Promise<{ feedback: string; suggestions: string[]; providerMode: "gateway" | "fallback" }> {
  const words = input.content.trim() ? input.content.trim().split(/\s+/).length : 0;

  if (input.allowAi) {
    try {
      const { text } = await generateText({
        model: "google/gemini-2.5-flash",
        system:
          input.policy === "feedback_only"
            ? "You are a career writing coach. Provide concise structural critique ONLY — do NOT write or rewrite any prose for the candidate."
            : "You are a career writing coach. Give crisp, practical advice and a concise improvement outline.",
        prompt: `Programme: ${input.programmeTitle}\nDiscipline: ${input.disciplineName}\nMode: ${input.mode}\nWord count: ${words}\nDraft:\n${redactPii(input.content)}`,
      });
      return {
        feedback: text.trim(),
        suggestions: [],
        providerMode: "gateway",
      };
    } catch {
      // Fallback below
    }
  }

  const suggestions: string[] = [];
  if (words < 120) suggestions.push("Expand your evidence: include at least one concrete project or academic problem you solved.");
  if (!/\d/.test(input.content)) suggestions.push("Add at least one quantified result (percentage, volume, time saved, or ZMW figure).");
  if (!/\b(because|result|outcome|impact|learned|solved)\b/i.test(input.content)) {
    suggestions.push("Connect each action explicitly to its outcome and what you learned.");
  }
  if (suggestions.length === 0) {
    suggestions.push("It has numbers and outcomes. Now ask a person to read it, and practice explaining every claim aloud.");
  }

  return {
    feedback:
      input.policy === "feedback_only"
        ? `Quick check of ${words} words. Nothing was written or changed for you.`
        : `Quick check of ${words} words for ${input.programmeTitle}.`,
    suggestions,
    providerMode: "fallback",
  };
}
