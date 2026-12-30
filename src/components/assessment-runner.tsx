"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  Play,
  RotateCcw,
  XCircle,
} from "lucide-react";

interface SanitizedItem {
  id: string;
  itemType: "mcq" | "sjt_best_worst" | "short_response" | "essay_prompt";
  prompt: string;
  stimulus?: string;
  options?: string[];
  competencyTags: string[];
  maxScore: number;
}

interface SanitizedBank {
  slug: string;
  title: string;
  category: string;
  domain: string;
  timeLimitSeconds: number;
  targetPaceSecondsPerItem: number;
  benchmarkPct: number;
  benchmarkLabel: string;
  description: string;
  items: SanitizedItem[];
}

export interface BankSummaryCard {
  slug: string;
  title: string;
  category: string;
  domain: string;
  disciplineSlug?: string;
  difficultyTier: string;
  timeLimitSeconds: number;
  itemCount: number;
  benchmarkPct: number;
  benchmarkLabel: string;
  description: string;
}

interface ResultPayload {
  attempt: {
    accuracyPct: number;
    avgSecondsPerItem: number;
    rawScore: number;
    maxScore: number;
  };
  meetsBenchmark: boolean;
  benchmarkPct: number;
  benchmarkLabel: string;
  targetPaceSeconds: number;
  breakdown: Array<{
    itemId: string;
    prompt: string;
    score: number;
    maxScore: number;
    isCorrect: boolean;
    explanation: string;
  }>;
}

export function AssessmentRunner({
  banks,
  initialBankSlug,
}: {
  banks: BankSummaryCard[];
  initialBankSlug?: string;
}) {
  const [activeBank, setActiveBank] = useState<SanitizedBank | null>(null);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [answers, setAnswers] = useState<
    Record<
      string,
      {
        selectedIndex?: number;
        bestIndex?: number;
        worstIndex?: number;
        textResponse?: string;
      }
    >
  >({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ResultPayload | null>(null);

  useEffect(() => {
    if (!activeBank || result) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
      setElapsed((e) => e + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [activeBank, result]);

  async function startBank(slug: string) {
    setLoading(true);
    setResult(null);
    setAnswers({});
    setElapsed(0);
    try {
      const res = await fetch("/api/assessments/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bankSlug: slug }),
      });
      const data = await res.json();
      if (!res.ok) return;
      setActiveBank(data.bank);
      setAttemptId(data.attemptId);
      setSecondsLeft(data.bank.timeLimitSeconds);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit() {
    if (!activeBank || !attemptId) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/assessments/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attemptId,
          bankSlug: activeBank.slug,
          elapsedSeconds: Math.max(1, elapsed),
          answers,
        }),
      });
      const data = await res.json();
      if (res.ok) setResult(data);
    } finally {
      setSubmitting(false);
    }
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  if (!activeBank) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {banks.map((b) => {
          const isHighlighted = initialBankSlug === b.slug;
          return (
            <div
              key={b.slug}
              className={`card-minimal flex flex-col justify-between p-6 ${
                isHighlighted ? "border-[#C26D2D]" : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#FAF9F6] px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase text-[#C26D2D] border border-[#E7E5E4]">
                    {b.difficultyTier}
                  </span>
                  <span className="font-mono text-[11px] text-[#64748B]">
                    {Math.round(b.timeLimitSeconds / 60)}m · {b.itemCount} items
                  </span>
                </div>
                <h2 className="mt-4 text-[16px] font-semibold text-[#0F172A]">
                  {b.title}
                </h2>
                <p className="mt-2 text-[13px] leading-relaxed text-[#64748B]">
                  {b.description}
                </p>
                <p className="mt-3 font-mono text-[11px] text-[#15803D]">
                  Target bar: ≥{b.benchmarkPct}% ({b.benchmarkLabel})
                </p>
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={() => startBank(b.slug)}
                className="btn-primary mt-5 inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[13px] font-medium disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    Start Timed Assessment
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    );
  }

  if (result) {
    return (
      <div className="space-y-6">
        <div className="card-minimal p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#64748B]">
                Graded Server-Side · {activeBank.title}
              </p>
              <h2 className="mt-1 text-3xl font-semibold text-[#0F172A]">
                {result.attempt.accuracyPct}%{" "}
                <span className="text-lg font-normal text-[#64748B]">
                  ({result.attempt.rawScore}/{result.attempt.maxScore} pts)
                </span>
              </h2>
              <p
                className={`mt-1 text-[13px] font-medium ${
                  result.meetsBenchmark ? "text-[#15803D]" : "text-[#B45309]"
                }`}
              >
                {result.meetsBenchmark
                  ? `Meets target benchmark (≥${result.benchmarkPct}% — ${result.benchmarkLabel})`
                  : `Below target benchmark (${result.benchmarkPct}% — ${result.benchmarkLabel})`}
              </p>
            </div>
            <div className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-4 py-3 font-mono text-[12px]">
              <p className="text-[#64748B]">Pace</p>
              <p className="mt-0.5 text-[16px] font-semibold text-[#0F172A]">
                {result.attempt.avgSecondsPerItem}s / item
              </p>
              <p className="text-[10px] text-[#94A3B8]">
                Target ≤ {result.targetPaceSeconds}s
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => startBank(activeBank.slug)}
              className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-medium"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Retake Assessment
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveBank(null);
                setResult(null);
              }}
              className="rounded-xl border border-[#E7E5E4] bg-white px-4 py-2 text-[13px] font-medium text-[#0F172A]"
            >
              Choose Another Track
            </button>
            <Link
              href="/readiness"
              className="btn-copper inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-medium"
            >
              View Updated Readiness Index
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="space-y-3">
          {result.breakdown.map((row, idx) => (
            <div key={row.itemId} className="card-minimal p-5">
              <div className="flex items-start justify-between gap-3">
                <p className="text-[14px] font-semibold text-[#0F172A]">
                  <span className="mr-2 font-mono text-[12px] text-[#94A3B8]">
                    Q{idx + 1}
                  </span>
                  {row.prompt}
                </p>
                {row.isCorrect ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#15803D]" />
                ) : (
                  <XCircle className="h-5 w-5 shrink-0 text-[#B91C1C]" />
                )}
              </div>
              <p className="mt-2 font-mono text-[11px] text-[#64748B]">
                Score: {row.score}/{row.maxScore}
              </p>
              <p className="mt-2 rounded-lg bg-[#FAF9F6] p-3 text-[13px] text-[#334155]">
                {row.explanation}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Sticky Timer Bar */}
      <div className="sticky top-16 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7E5E4] bg-white/95 px-5 py-3 backdrop-blur">
        <div>
          <p className="text-[14px] font-semibold text-[#0F172A]">{activeBank.title}</p>
          <p className="font-mono text-[11px] text-[#64748B]">
            {Object.keys(answers).length}/{activeBank.items.length} answered
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 font-mono text-[13px] font-semibold ${
              secondsLeft < 60
                ? "bg-[#FEF2F2] text-[#B91C1C]"
                : "bg-[#FAF9F6] text-[#0F172A] border border-[#E7E5E4]"
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            {mm}:{ss}
          </span>
          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="btn-primary rounded-xl px-4 py-1.5 text-[13px] font-medium disabled:opacity-50"
          >
            {submitting ? "Grading…" : "Submit & Grade"}
          </button>
        </div>
      </div>

      {/* Items */}
      <div className="space-y-4">
        {activeBank.items.map((item, idx) => {
          const current = answers[item.id] || {};
          return (
            <article key={item.id} className="card-minimal p-6">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-semibold text-[#C26D2D]">
                  Q{String(idx + 1).padStart(2, "0")}
                </span>
                <span className="rounded bg-[#FAF9F6] px-2 py-0.5 font-mono text-[10px] uppercase text-[#64748B] border border-[#E7E5E4]">
                  {item.itemType.replaceAll("_", " ")}
                </span>
              </div>

              {item.stimulus && (
                <p className="mt-3 rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-3.5 text-[13px] italic leading-relaxed text-[#475569]">
                  {item.stimulus}
                </p>
              )}

              <p className="mt-3 text-[15px] font-semibold leading-snug text-[#0F172A]">
                {item.prompt}
              </p>

              {item.itemType === "mcq" && item.options && (
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {item.options.map((opt, optIdx) => {
                    const selected = current.selectedIndex === optIdx;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [item.id]: { selectedIndex: optIdx },
                          }))
                        }
                        className={`rounded-xl border px-4 py-3 text-left text-[13px] font-medium transition-colors ${
                          selected
                            ? "border-[#0F172A] bg-[#0F172A] text-white"
                            : "border-[#E7E5E4] bg-[#FAF9F6] text-[#0F172A] hover:border-[#0F172A]/40"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}

              {item.itemType === "sjt_best_worst" && item.options && (
                <div className="mt-4 space-y-2">
                  {item.options.map((opt, optIdx) => {
                    const isBest = current.bestIndex === optIdx;
                    const isWorst = current.worstIndex === optIdx;
                    return (
                      <div
                        key={opt}
                        className="flex flex-col gap-2 rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <p className="text-[13px] text-[#0F172A]">{opt}</p>
                        <div className="flex shrink-0 gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setAnswers((prev) => ({
                                ...prev,
                                [item.id]: {
                                  ...prev[item.id],
                                  bestIndex: optIdx,
                                  worstIndex:
                                    prev[item.id]?.worstIndex === optIdx
                                      ? undefined
                                      : prev[item.id]?.worstIndex,
                                },
                              }))
                            }
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-medium ${
                              isBest
                                ? "bg-[#15803D] text-white"
                                : "border border-[#E7E5E4] bg-white text-[#334155]"
                            }`}
                          >
                            Best
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setAnswers((prev) => ({
                                ...prev,
                                [item.id]: {
                                  ...prev[item.id],
                                  worstIndex: optIdx,
                                  bestIndex:
                                    prev[item.id]?.bestIndex === optIdx
                                      ? undefined
                                      : prev[item.id]?.bestIndex,
                                },
                              }))
                            }
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-medium ${
                              isWorst
                                ? "bg-[#B91C1C] text-white"
                                : "border border-[#E7E5E4] bg-white text-[#334155]"
                            }`}
                          >
                            Worst
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {(item.itemType === "short_response" ||
                item.itemType === "essay_prompt") && (
                <textarea
                  rows={item.itemType === "essay_prompt" ? 8 : 4}
                  value={current.textResponse || ""}
                  onChange={(e) =>
                    setAnswers((prev) => ({
                      ...prev,
                      [item.id]: { textResponse: e.target.value },
                    }))
                  }
                  placeholder="Write a structured, evidence-backed response…"
                  className="mt-4 w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-3.5 text-[13px] leading-relaxed outline-none focus:border-[#0F172A] focus:bg-white"
                />
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
