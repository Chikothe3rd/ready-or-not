"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Loader2,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
} from "lucide-react";
import type { DisciplineTrack, Programme } from "@/lib/types";
import type { StoredDocSummary } from "@/lib/data/store";
import type { ExtractedClaim, InterviewEvaluationResult } from "@/lib/ai/engine";

interface Turn {
  role: "interviewer" | "candidate";
  personaName: string;
  text: string;
  claimRefId?: string | null;
}

const MODES = [
  { value: "screening", label: "Screening Interview" },
  { value: "technical", label: "Technical Interview" },
  { value: "panel", label: "Multi-Persona Panel" },
  { value: "final", label: "Final Interview" },
  { value: "statement_defence", label: "Personal Statement Defence" },
] as const;

export function InterviewCentreClient({
  tracks,
  programmes,
  vaultDocs,
  initialMode,
  initialDisciplineSlug,
  initialProgrammeSlug,
}: {
  tracks: DisciplineTrack[];
  programmes: Programme[];
  vaultDocs: StoredDocSummary[];
  initialMode?: string;
  initialDisciplineSlug: string;
  initialProgrammeSlug?: string;
}) {
  const [mode, setMode] = useState<string>(
    MODES.some((m) => m.value === initialMode) ? initialMode! : "panel"
  );
  const [disciplineSlug, setDisciplineSlug] = useState(initialDisciplineSlug);
  const [programmeSlug, setProgrammeSlug] = useState(initialProgrammeSlug || "");
  const [difficulty, setDifficulty] = useState<"foundation" | "graduate" | "competitive">(
    "graduate"
  );

  const defaultCvText =
    vaultDocs.find((d) => d.documentType === "cv")?.textSummary || "";
  const defaultClText =
    vaultDocs.find((d) => d.documentType === "cover_letter")?.textSummary || "";

  const [cvText, setCvText] = useState(defaultCvText);
  const [coverLetterText, setCoverLetterText] = useState(defaultClText);
  const [statementText, setStatementText] = useState("");

  // Active session state
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [claims, setClaims] = useState<ExtractedClaim[]>([]);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [providerMode, setProviderMode] = useState<"gateway" | "fallback">("fallback");
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [evaluation, setEvaluation] = useState<InterviewEvaluationResult | null>(null);

  async function startInterview(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setEvaluation(null);
    try {
      const res = await fetch("/api/interviews/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          difficulty,
          disciplineSlug,
          programmeSlug: programmeSlug || undefined,
          cvText,
          coverLetterText,
          statementText,
        }),
      });
      const data = await res.json();
      if (!res.ok) return;
      setSessionId(data.sessionId);
      setClaims(data.claims || []);
      setProviderMode(data.openingTurn.providerMode);
      setTurns([
        {
          role: "interviewer",
          personaName: data.openingTurn.personaName,
          text: data.openingTurn.text,
          claimRefId: data.openingTurn.claimRefId,
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  async function sendAnswer(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || !sessionId || busy) return;
    const msg = input.trim();
    const priorHistory = turns.map((t) => ({
      role: t.role,
      personaName: t.personaName,
      text: t.text,
    }));

    setInput("");
    setTurns((prev) => [
      ...prev,
      { role: "candidate", personaName: "You", text: msg },
    ]);
    setBusy(true);
    try {
      const res = await fetch("/api/interviews/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          mode,
          difficulty,
          disciplineSlug,
          programmeSlug: programmeSlug || undefined,
          cvText,
          coverLetterText,
          statementText,
          claims,
          history: priorHistory,
          candidateMessage: msg,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setProviderMode(data.providerMode);
        setTurns((prev) => [
          ...prev,
          {
            role: "interviewer",
            personaName: data.personaName,
            text: data.reply,
            claimRefId: data.claimRefId,
          },
        ]);
      }
    } finally {
      setBusy(false);
    }
  }

  async function endAndGrade() {
    if (!sessionId || busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/interviews/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          mode,
          disciplineSlug,
          programmeSlug: programmeSlug || undefined,
          cvText,
          history: turns.map((t) => ({
            role: t.role,
            personaName: t.personaName,
            text: t.text,
          })),
        }),
      });
      const data = await res.json();
      if (res.ok) setEvaluation(data.evaluation);
    } finally {
      setBusy(false);
    }
  }

  if (evaluation) {
    const axes = [
      { label: "Authenticity & Ownership", val: evaluation.axisScores.authenticityOwnership },
      { label: "First-Principles Reasoning", val: evaluation.axisScores.firstPrinciplesReasoning },
      { label: "Technical Accuracy", val: evaluation.axisScores.technicalAccuracy },
      { label: "Adaptability Under Pushback", val: evaluation.axisScores.adaptabilityUnderPushback },
      { label: "Communication Clarity", val: evaluation.axisScores.communicationClarity },
    ];

    return (
      <div className="space-y-6">
        <div className="card-minimal p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#C26D2D]">
                Interview Evaluation Scorecard ·{" "}
                {evaluation.evaluatorMode === "gateway"
                  ? "Vercel AI Gateway"
                  : "Smart Rubric Engine"}
              </p>
              <h2 className="mt-1 text-4xl font-semibold text-[#0F172A]">
                {evaluation.overallScore}
                <span className="text-xl font-normal text-[#64748B]"> / 100</span>
              </h2>
              <p className="mt-2 max-w-2xl text-[13px] text-[#475569]">
                {evaluation.summaryFeedback}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setSessionId(null);
                  setEvaluation(null);
                  setTurns([]);
                }}
                className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-medium"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                New Interview
              </button>
              <Link
                href="/readiness"
                className="btn-copper inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-medium"
              >
                View Readiness Index
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {axes.map((a) => (
              <div
                key={a.label}
                className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-4"
              >
                <p className="font-mono text-[20px] font-semibold text-[#0F172A]">
                  {a.val}
                  <span className="text-[12px] text-[#94A3B8]">/4</span>
                </p>
                <p className="mt-1 text-[11px] font-medium leading-snug text-[#475569]">
                  {a.label}
                </p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#E7E5E4]">
                  <div
                    className="h-full rounded-full bg-[#15803D]"
                    style={{ width: `${Math.round((a.val / 4) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="card-minimal p-6">
            <h3 className="text-[15px] font-semibold text-[#15803D]">Strengths</h3>
            <ul className="mt-3 space-y-2 text-[13px] text-[#334155]">
              {evaluation.strengths.map((s) => (
                <li key={s} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="card-minimal p-6">
            <h3 className="text-[15px] font-semibold text-[#B45309]">
              Focus Areas to Strengthen
            </h3>
            <ul className="mt-3 space-y-2 text-[13px] text-[#334155]">
              {evaluation.weaknesses.map((w) => (
                <li key={w} className="flex items-start gap-2">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#C26D2D]" />
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {evaluation.evidenceQuotes.length > 0 && (
          <div className="card-minimal p-6">
            <h3 className="text-[14px] font-semibold text-[#0F172A]">
              Cited Evidence From Your Responses
            </h3>
            <div className="mt-3 space-y-2">
              {evaluation.evidenceQuotes.map((q) => (
                <blockquote
                  key={q}
                  className="rounded-xl border-l-4 border-[#C26D2D] bg-[#FAF9F6] px-4 py-2.5 text-[13px] italic text-[#334155]"
                >
                  {q}
                </blockquote>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (!sessionId) {
    return (
      <form onSubmit={startInterview} className="grid gap-6 lg:grid-cols-12">
        <div className="card-minimal space-y-5 p-6 lg:col-span-7">
          <h2 className="text-lg font-semibold text-[#0F172A]">
            Configure Your AI Virtual Interview
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[12px] font-medium text-[#334155]">
                Interview Mode
              </label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-[13px]"
              >
                {MODES.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#334155]">
                Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(e) =>
                  setDifficulty(
                    e.target.value as "foundation" | "graduate" | "competitive"
                  )
                }
                className="mt-1 w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-[13px]"
              >
                <option value="foundation">Foundation</option>
                <option value="graduate">Graduate Standard</option>
                <option value="competitive">Competitive (IDC / KoBold Bar)</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[12px] font-medium text-[#334155]">
                Discipline Track
              </label>
              <select
                value={disciplineSlug}
                onChange={(e) => setDisciplineSlug(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-[13px]"
              >
                {tracks.map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#334155]">
                Target Employer Context{" "}
                <span className="font-normal text-[#94A3B8]">(optional)</span>
              </label>
              <select
                value={programmeSlug}
                onChange={(e) => setProgrammeSlug(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-[13px]"
              >
                <option value="">Standalone Discipline Interview</option>
                {programmes.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.organisation.name} — {p.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-[12px] font-medium text-[#334155]">
              <FileText className="h-3.5 w-3.5 text-[#C26D2D]" />
              Attach / Paste CV Highlights (AI grades you on your CV)
            </label>
            <textarea
              rows={4}
              value={cvText}
              onChange={(e) => setCvText(e.target.value)}
              placeholder="Paste projects, tools, internships, achievements & metrics from your CV (e.g., 'Built a REST API in Next.js/Postgres that reduced reporting delays by 40%…')"
              className="mt-1 w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-3 text-[13px] outline-none focus:border-[#0F172A] focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#334155]">
              Attach / Paste Cover Letter{" "}
              <span className="font-normal text-[#94A3B8]">(optional)</span>
            </label>
            <textarea
              rows={3}
              value={coverLetterText}
              onChange={(e) => setCoverLetterText(e.target.value)}
              placeholder="Paste your cover letter motivation or role alignment points…"
              className="mt-1 w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-3 text-[13px] outline-none focus:border-[#0F172A] focus:bg-white"
            />
          </div>

          {mode === "statement_defence" && (
            <div>
              <label className="block text-[12px] font-medium text-[#991B1B]">
                Personal Statement to Defend (KoBold Defence Mode)
              </label>
              <textarea
                rows={4}
                value={statementText}
                onChange={(e) => setStatementText(e.target.value)}
                placeholder="Paste your human-authored personal statement — the interviewer will extract atomic claims and challenge every decision…"
                className="mt-1 w-full rounded-xl border border-[#FECACA] bg-[#FEF2F2]/40 p-3 text-[13px] outline-none focus:border-[#B91C1C]"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-[14px] font-medium disabled:opacity-50"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <MessageSquare className="h-4 w-4" />
                Enter Virtual Interview Room
              </>
            )}
          </button>
        </div>

        <aside className="space-y-4 lg:col-span-5">
          <div className="card-minimal p-6">
            <h3 className="text-[15px] font-semibold text-[#0F172A]">
              How Grading Works
            </h3>
            <p className="mt-2 text-[13px] leading-relaxed text-[#64748B]">
              We extract concrete claims from your attached CV, cover letter, or
              personal statement, challenge vague answers in real time, and score the
              transcript on 5 anchored axes:
            </p>
            <ul className="mt-4 space-y-2 text-[13px] text-[#334155]">
              {[
                "Authenticity & Ownership (0–4)",
                "First-Principles Reasoning (0–4)",
                "Technical Accuracy (0–4)",
                "Adaptability Under Pushback (0–4)",
                "Communication Clarity (0–4)",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#15803D]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="card-minimal p-5">
            <p className="text-[13px] text-[#475569]">
              Want to store PDFs/DOCX files permanently first?{" "}
              <Link href="/studio" className="font-medium text-[#C26D2D] underline">
                Open CV & Document Vault
              </Link>
              .
            </p>
          </div>
        </aside>
      </form>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="card-minimal flex flex-col overflow-hidden lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7E5E4] bg-[#0F172A] px-5 py-3.5 text-[#FAF9F6]">
          <div>
            <p className="text-[13px] font-semibold capitalize">
              {mode.replaceAll("_", " ")} Interview
            </p>
            <p className="font-mono text-[10px] text-[#CBD5E1]">
              Engine:{" "}
              {providerMode === "gateway"
                ? "Vercel AI Gateway (Gemini)"
                : "Smart Rubric Engine"}
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={endAndGrade}
            className="btn-copper rounded-lg px-3.5 py-1.5 text-[12px] font-medium disabled:opacity-50"
          >
            End & Grade Interview
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto bg-[#FAF9F6] p-5 max-h-[520px]">
          {turns.map((turn, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${
                turn.role === "candidate" ? "items-end" : "items-start"
              }`}
            >
              <span className="mb-1 font-mono text-[10px] text-[#64748B]">
                {turn.personaName}
              </span>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed ${
                  turn.role === "candidate"
                    ? "bg-[#0F172A] text-[#FAF9F6]"
                    : "border border-[#E7E5E4] bg-white text-[#0F172A]"
                }`}
              >
                {turn.text}
              </div>
            </div>
          ))}
          {busy && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-[#E7E5E4] bg-white px-4 py-2 text-[12px] text-[#64748B]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Interviewer is reviewing your response…
            </div>
          )}
        </div>

        <form
          onSubmit={sendAnswer}
          className="flex items-end gap-2 border-t border-[#E7E5E4] bg-white p-4"
        >
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Respond clearly with context, your action, trade-offs, and measurable result…"
            className="flex-1 rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2.5 text-[13px] outline-none focus:border-[#0F172A] focus:bg-white"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            className="btn-primary inline-flex h-11 items-center gap-1.5 rounded-xl px-4 text-[13px] font-medium disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
            Send
          </button>
        </form>
      </div>

      <aside className="space-y-4 lg:col-span-4">
        <div className="card-minimal p-5">
          <h3 className="text-[13px] font-semibold uppercase tracking-wide text-[#0F172A]">
            Extracted Claims Under Review ({claims.length})
          </h3>
          {claims.length === 0 ? (
            <p className="mt-2 text-[12px] text-[#64748B]">
              No CV/statement text was pasted — questions are tailored to your discipline
              track.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {claims.map((c) => (
                <li
                  key={c.id}
                  className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-3 text-[12px]"
                >
                  <span className="font-mono text-[10px] uppercase text-[#C26D2D]">
                    {c.source.replaceAll("_", " ")} · {c.theme}
                  </span>
                  <p className="mt-1 text-[#0F172A]">&ldquo;{c.excerpt}&rdquo;</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
