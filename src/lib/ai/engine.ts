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

export function isAiGatewayAvailable(): boolean {
  return Boolean(
    process.env.AI_GATEWAY_API_KEY?.trim() ||
      process.env.VERCEL_OIDC_TOKEN?.trim()
  );
}

/** Strip direct PII (email, phone, NRC digits) before calling external AI models. */
export function redactPii(text: string): string {
  return text
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[EMAIL_REDACTED]")
    .replace(/\b\d{6}\/\d{2}\/\d{1}\b/g, "[NRC_REDACTED]")
    .replace(/(\+260|0)\s?9\d{1}\s?\d{3}\s?\d{4}/g, "[PHONE_REDACTED]")
    .slice(0, 6000);
}

export function getPersonasForMode(
  mode: string,
  programme?: Programme | null
): Array<{ name: string; role: string; focus: string }> {
  if (mode === "panel") {
    return [
      {
        name: "Ms. Chanda Mwamba",
        role: "Head of HR",
        focus: "Motivation, integrity, teamwork, and long-term fit",
      },
      {
        name: "Mr. Kelvin Phiri",
        role: "Operations / Hiring Manager",
        focus: "Execution under pressure, priorities, and commercial impact",
      },
      {
        name: "Dr. Thandiwe Lungu",
        role: "Technical Lead",
        focus: "First-principles reasoning, trade-offs, and CV depth",
      },
    ];
  }
  if (mode === "final") {
    return [
      {
        name: "Ms. Chanda Mwamba",
        role: programme?.slug === "access-bank-zambia-eltp" ? "Head of HR" : "Executive Committee Chair",
        focus: "Executive clarity, ethics, motivation, and composure under pressure",
      },
    ];
  }
  if (mode === "statement_defence") {
    return [
      {
        name: "Dr. Thandiwe Lungu",
        role: "Technical Defence Interviewer",
        focus: "Challenging claims, technical decisions, failure modes, and AI limitations",
      },
    ];
  }
  if (mode === "technical") {
    return [
      {
        name: "Mr. Mutale Banda",
        role: "Senior Technical Assessor",
        focus: "Domain accuracy, quantitative checks, and design trade-offs",
      },
    ];
  }
  return [
    {
      name: "Ms. Mapalo Tembo",
      role: "Graduate Recruitment Lead",
      focus: "Background clarity, CV alignment, motivation, and structured answers",
    },
  ];
}

export function extractClaimsFromDocuments(input: {
  cvText?: string;
  coverLetterText?: string;
  statementText?: string;
}): ExtractedClaim[] {
  const claims: ExtractedClaim[] = [];
  const sources: Array<{ text?: string; source: ExtractedClaim["source"] }> = [
    { text: input.statementText, source: "statement" },
    { text: input.cvText, source: "cv" },
    { text: input.coverLetterText, source: "cover_letter" },
  ];

  const metricRx = /\b\d+(?:\.\d+)?%|\bZMW\s?\d[\d,.]*|\$\d[\d,.]*/i;
  const actionRx = /\b(built|designed|led|implemented|analysed|analyzed|reduced|increased|launched|automated|managed|developed|created|improved|modeled|modelled|deployed)\b/i;

  for (const s of sources) {
    if (!s.text || s.text.trim().length < 20) continue;
    const sentences = s.text
      .replace(/\n+/g, ". ")
      .split(/(?<=[.!?])\s+/)
      .map((line) => line.trim())
      .filter((line) => line.length >= 25 && line.length <= 240);

    for (const sentence of sentences) {
      if (claims.length >= 6) break;
      const hasMetric = metricRx.test(sentence);
      const hasAction = actionRx.test(sentence);
      if (!hasMetric && !hasAction && claims.length >= 2) continue;

      const theme: ExtractedClaim["theme"] = hasMetric
        ? "metric"
        : /led|managed|team|stakeholder/i.test(sentence)
          ? "leadership"
          : /why|passionate|motivated|mission|impact/i.test(sentence)
            ? "motivation"
            : /api|sql|python|model|ai|geolog|system|react|data|risk|campaign|npv/i.test(sentence)
              ? "technical"
              : "project";

      const probeAngle =
        theme === "metric"
          ? "Verify the exact baseline, calculation method, and your personal share of that result."
          : theme === "technical"
            ? "Challenge the technical choice versus a simpler alternative and ask what fails first."
            : theme === "leadership"
              ? "Probe conflict, ownership, and a concrete mistake made while leading."
              : theme === "motivation"
                ? "Push past generic admiration toward evidence of genuine initiative."
                : "Ask for concrete constraints, decisions made, and measurable outcomes.";

      claims.push({
        id: `claim-${claims.length + 1}`,
        excerpt: sentence.slice(0, 160),
        source: s.source,
        theme,
        probeAngle,
      });
    }
  }

  return claims;
}

export async function generateInterviewTurn(input: {
  mode: string;
  difficulty: string;
  discipline: DisciplineTrack;
  programme?: Programme | null;
  personas: Array<{ name: string; role: string; focus: string }>;
  cvText?: string;
  coverLetterText?: string;
  statementText?: string;
  claims: ExtractedClaim[];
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

  if (isAiGatewayAvailable()) {
    try {
      const transcript = input.history
        .slice(-10)
        .map((t) => `${t.personaName}: ${t.text}`)
        .join("\n");

      const systemPrompt = [
        `You are ${persona.name}, ${persona.role}, conducting a realistic ${input.difficulty}-level ${input.mode.replaceAll("_", " ")} interview.`,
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
        input.statementText
          ? `Submitted Personal Statement excerpt:\n${redactPii(input.statementText).slice(0, 2000)}`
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
              ? `Open the interview warmly but rigorously by referencing this specific claim from their ${targetClaim.source}: "${targetClaim.excerpt}". Probe angle: ${targetClaim.probeAngle}`
              : `Open the interview briefly and ask your first discipline-tailored question for ${input.discipline.name}.`
            : `Interview transcript so far:\n${transcript}\n\nRespond as ${persona.name} with one sharp follow-up question${targetClaim ? ` (consider probing: "${targetClaim.excerpt}")` : ""}.`,
      });

      if (text && text.trim().length > 10) {
        return {
          reply: text.trim(),
          personaName: `${persona.name} · ${persona.role}`,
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

  let reply = "";
  if (interviewerTurnsCount === 0) {
    if (targetClaim) {
      reply = `Welcome — I've reviewed your attached ${targetClaim.source.replaceAll("_", " ")}. You highlighted: "${targetClaim.excerpt}" — walk me through your exact personal decision there and what constraints you faced.`;
    } else if (input.programme) {
      reply = `Welcome to this ${input.programme.organisation.name} practice ${input.mode.replaceAll("_", " ")} interview. Grounded in your ${input.discipline.shortName} background, why does this role fit your trajectory right now, and what specific capability makes you ready for Day 1?`;
    } else {
      reply = `Welcome to your ${input.discipline.shortName} ${input.mode.replaceAll("_", " ")} interview. Walk me through a concrete problem you solved recently — what was the hardest decision and how did you measure whether it worked?`;
    }
  } else if (lastWords > 0 && lastWords < 18) {
    reply = `That felt quite brief. In a competitive panel, we need evidence rather than headlines — expand on the exact action YOU took, one trade-off you rejected, and the measurable outcome.`;
  } else if (targetClaim && interviewerTurnsCount <= 4) {
    reply = `Let me press further on your ${targetClaim.source.replaceAll("_", " ")} claim: "${targetClaim.excerpt}". ${targetClaim.probeAngle}`;
  } else if (interviewerTurnsCount === 1) {
    reply = `Interesting. Now take the other side: ${input.discipline.interviewFocus.sampleAngle}`;
  } else if (interviewerTurnsCount === 2) {
    reply = `Suppose your proposed approach failed halfway through execution under tight deadline pressure. How would you diagnose the root cause early and communicate the risk to senior stakeholders?`;
  } else if (interviewerTurnsCount === 3 && input.programme?.slug === "kobold-metals-2027-internship") {
    reply = `Where would you deliberately NOT apply AI or automation on noisy Zambian exploration data — and what human verification step would you insist on before committing drilling spend?`;
  } else {
    reply = `Final challenge from my side: if you had to summarise in two crisp sentences why a ${input.discipline.shortName} hiring panel should shortlist you ahead of 50 other strong graduates, what concrete evidence would you lead with?`;
  }

  return {
    reply,
    personaName: `${persona.name} · ${persona.role}`,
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
  history: InterviewTurnItem[];
}): Promise<InterviewEvaluationResult> {
  const candidateTurns = input.history.filter((t) => t.role === "candidate");

  if (isAiGatewayAvailable() && candidateTurns.length > 0) {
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
  if (hasOwnership) strengths.push("Clear personal ownership using first-person decision framing.");
  if (hasMetrics) strengths.push("Grounded responses with concrete numbers and measurable context.");
  if (hasReasoning) strengths.push("Explained causal logic, trade-offs, or constraints instead of buzzwords.");
  if (strengths.length === 0) {
    strengths.push("Completed the interview session and engaged with structured follow-up prompts.");
  }

  const weaknesses: string[] = [];
  if (!hasMetrics) weaknesses.push("Add specific metrics (%, ZMW, volume, or time saved) to back up your claims.");
  if (!hasOwnership) weaknesses.push("Clarify your individual decisions rather than relying on generic 'we' statements.");
  if (!hasAdaptation) weaknesses.push("Explicitly state failure modes, risks, and how you would revise if assumptions break.");
  if (avgWordsPerTurn < 25) weaknesses.push("Aim for concise 45–90 word STAR responses with Context → Action → Result.");
  if (weaknesses.length === 0) {
    weaknesses.push("Continue sharpening edge-case answers against timed panel pressure.");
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
        : `Evaluated ${candidateTurns.length} response(s) (~${Math.round(avgWordsPerTurn)} words/turn) using the 5-axis ${input.discipline.shortName} rubric. Re-run with Vercel AI Gateway enabled for deep semantic grading.`,
  };
}

export async function generateWritingFeedback(input: {
  policy: AiWritingPolicy;
  mode: "feedback" | "draft";
  content: string;
  programmeTitle: string;
  disciplineName: string;
}): Promise<{ feedback: string; suggestions: string[]; providerMode: "gateway" | "fallback" }> {
  const words = input.content.trim() ? input.content.trim().split(/\s+/).length : 0;

  if (isAiGatewayAvailable()) {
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
        suggestions: ["Tighten your opening thesis sentence.", "Quantify one concrete project result."],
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
    suggestions.push("Strong structure and specificity. Prepare to defend every claim orally in the Interview Centre.");
  }

  return {
    feedback:
      input.policy === "feedback_only"
        ? `Feedback-only check complete (${words} words). No prose was generated or rewritten so your authentic voice stays intact.`
        : `Coaching review complete (${words} words) tailored for ${input.disciplineName} at ${input.programmeTitle}.`,
    suggestions,
    providerMode: "fallback",
  };
}
