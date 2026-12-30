"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  XCircle,
} from "lucide-react";
import type {
  ComparisonVisualPayload,
  FlowVisualPayload,
  FormulaVisualPayload,
  LayersVisualPayload,
  LearningLesson,
  LessonProgressMap,
  MatrixVisualPayload,
} from "@/lib/types";

function VisualDiagram({ lesson }: { lesson: LearningLesson }) {
  if (lesson.visualType === "flow") {
    const payload = lesson.visualPayload as FlowVisualPayload;
    return (
      <div className="grid gap-3 md:grid-cols-5">
        {payload.steps.map((step, i) => (
          <div key={step.step} className="relative flex flex-col">
            <div className="h-full rounded-xl border border-[#E7E5E4] bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold text-[#C26D2D]">
                  {step.step}
                </span>
                <span className="rounded bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#475569] border border-[#E7E5E4]">
                  {step.badge}
                </span>
              </div>
              <p className="mt-2.5 text-[13px] font-semibold text-[#0F172A]">
                {step.label}
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-[#64748B]">
                {step.detail}
              </p>
            </div>
            {i < payload.steps.length - 1 && (
              <ArrowRight className="mx-auto my-1 h-4 w-4 rotate-90 text-[#CBD5E1] md:hidden" />
            )}
          </div>
        ))}
      </div>
    );
  }

  if (lesson.visualType === "comparison") {
    const payload = lesson.visualPayload as ComparisonVisualPayload;
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-[#E7E5E4] bg-white p-5">
          <p className="text-[14px] font-semibold text-[#0F172A]">
            {payload.leftTitle}
          </p>
          <p className="mt-0.5 text-[12px] text-[#64748B]">
            {payload.leftSubtitle}
          </p>
          <ul className="mt-4 space-y-2">
            {payload.leftPoints.map((pt) => (
              <li
                key={pt}
                className="flex items-start gap-2 text-[13px] text-[#475569]"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#94A3B8]" />
                {pt}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4]/60 p-5">
          <p className="text-[14px] font-semibold text-[#14532D]">
            {payload.rightTitle}
          </p>
          <p className="mt-0.5 text-[12px] text-[#15803D]">
            {payload.rightSubtitle}
          </p>
          <ul className="mt-4 space-y-2">
            {payload.rightPoints.map((pt) => (
              <li
                key={pt}
                className="flex items-start gap-2 text-[13px] text-[#166534]"
              >
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15803D]" />
                {pt}
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  if (lesson.visualType === "formula") {
    const payload = lesson.visualPayload as FormulaVisualPayload;
    return (
      <div className="space-y-4">
        <div className="rounded-xl bg-[#0F172A] px-5 py-6 text-center text-[#FAF9F6]">
          <p className="font-mono text-[15px] font-medium tracking-tight sm:text-[17px]">
            {payload.equation}
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {payload.parts.map((part) => (
            <div
              key={part.symbol}
              className="rounded-xl border border-[#E7E5E4] bg-white p-4"
            >
              <p className="font-mono text-[12px] font-semibold text-[#C26D2D]">
                {part.symbol}
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-[#475569]">
                {part.meaning}
              </p>
            </div>
          ))}
        </div>
        <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-[13px] text-[#92400E]">
          {payload.example}
        </div>
      </div>
    );
  }

  if (lesson.visualType === "layers") {
    const payload = lesson.visualPayload as LayersVisualPayload;
    return (
      <div className="space-y-2.5">
        {payload.layers.map((layer, idx) => (
          <div
            key={layer.tier}
            className="flex flex-col gap-1 rounded-xl border border-[#E7E5E4] bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
            style={{
              borderLeftWidth: "4px",
              borderLeftColor:
                idx === 0 ? "#0F172A" : idx === 1 ? "#C26D2D" : idx === 2 ? "#15803D" : "#64748B",
            }}
          >
            <span className="font-mono text-[12px] font-semibold text-[#0F172A]">
              {layer.tier}
            </span>
            <span className="text-[13px] text-[#475569] sm:text-right">
              {layer.detail}
            </span>
          </div>
        ))}
      </div>
    );
  }

  const matrix = lesson.visualPayload as MatrixVisualPayload;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {matrix.cells.map((cell) => (
        <div
          key={cell.title}
          className="rounded-xl border border-[#E7E5E4] bg-white p-5"
        >
          <div className="flex items-start justify-between gap-2">
            <h4 className="text-[14px] font-semibold text-[#0F172A]">
              {cell.title}
            </h4>
            <span className="rounded-full bg-[#FAF9F6] px-2 py-0.5 font-mono text-[10px] font-medium text-[#C26D2D] border border-[#E7E5E4]">
              {cell.tag}
            </span>
          </div>
          <p className="mt-1.5 font-mono text-[12px] font-medium text-[#15803D]">
            {cell.metric}
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-[#475569]">
            {cell.body}
          </p>
        </div>
      ))}
    </div>
  );
}

export function VisualLessonViewer({
  lessons,
  initialProgress,
}: {
  lessons: LearningLesson[];
  initialProgress: LessonProgressMap;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState<LessonProgressMap>(initialProgress);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const lesson = lessons[activeIndex];
  if (!lesson) return null;

  const isCompleted = Boolean(progress[lesson.slug]?.completed);
  const isCorrect = selectedOption === lesson.quickCheck.correctIndex;

  async function handleCheckSubmit() {
    if (selectedOption === null) return;
    setSubmitted(true);
    setSaving(true);
    const passed = selectedOption === lesson.quickCheck.correctIndex;
    try {
      await fetch("/api/learning/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonSlug: lesson.slug,
          checkPassed: passed,
        }),
      });
      setProgress((prev) => ({
        ...prev,
        [lesson.slug]: {
          completed: true,
          checkPassed: passed,
          completedAt: new Date().toISOString(),
        },
      }));
    } finally {
      setSaving(false);
    }
  }

  function selectLesson(idx: number) {
    setActiveIndex(idx);
    setSelectedOption(null);
    setSubmitted(false);
  }

  const completedCount = lessons.filter((l) => progress[l.slug]?.completed).length;

  return (
    <div className="space-y-6">
      {/* Lesson Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {lessons.map((item, idx) => {
            const done = Boolean(progress[item.slug]?.completed);
            const active = idx === activeIndex;
            return (
              <button
                key={item.slug}
                type="button"
                onClick={() => selectLesson(idx)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-[13px] font-medium transition-colors ${
                  active
                    ? "bg-[#0F172A] text-[#FAF9F6]"
                    : "border border-[#E7E5E4] bg-white text-[#475569] hover:border-[#0F172A]/35"
                }`}
              >
                <span className="font-mono text-[11px] opacity-70">
                  0{idx + 1}
                </span>
                <span>{item.title}</span>
                {done && (
                  <CheckCircle2
                    className={`h-3.5 w-3.5 ${
                      active ? "text-[#4ADE80]" : "text-[#15803D]"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
        <span className="font-mono text-[12px] text-[#64748B]">
          {completedCount}/{lessons.length} completed
        </span>
      </div>

      {/* Visual Concept Card */}
      <article className="card-minimal p-5 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-[#E7E5E4] bg-[#FAF9F6] px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#C26D2D]">
            {lesson.visualType} diagram
          </span>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F0FDF4] px-2.5 py-0.5 text-[11px] font-medium text-[#15803D]">
              <CheckCircle2 className="h-3 w-3" />
              Completed
            </span>
          )}
        </div>

        <h2 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-[#0F172A]">
          {lesson.title}
        </h2>
        <p className="mt-2 max-w-3xl text-[14px] leading-relaxed text-[#475569]">
          {lesson.conceptSummary}
        </p>

        {/* Interactive Visual Canvas */}
        <div className="mt-6 rounded-2xl border border-[#E7E5E4] bg-[#FAF9F6] p-4 sm:p-6">
          <VisualDiagram lesson={lesson} />
        </div>

        {/* Key Takeaways */}
        <div className="mt-6">
          <h3 className="flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-wide text-[#0F172A]">
            <Lightbulb className="h-4 w-4 text-[#C26D2D]" />
            Interview-Ready Takeaways
          </h3>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {lesson.keyTakeaways.map((tip) => (
              <li
                key={tip}
                className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-3.5 text-[13px] leading-relaxed text-[#334155]"
              >
                {tip}
              </li>
            ))}
          </ul>
        </div>

        {/* Quick Concept Check */}
        <div className="mt-8 border-t border-[#E7E5E4] pt-6">
          <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#15803D]">
            Quick Concept Check
          </p>
          <p className="mt-1.5 text-[15px] font-semibold text-[#0F172A]">
            {lesson.quickCheck.question}
          </p>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {lesson.quickCheck.options.map((opt, idx) => {
              const chosen = selectedOption === idx;
              const isAnswer = idx === lesson.quickCheck.correctIndex;
              let style =
                "border-[#E7E5E4] bg-white text-[#0F172A] hover:border-[#0F172A]/40";
              if (submitted && isAnswer) {
                style = "border-[#15803D] bg-[#F0FDF4] text-[#14532D]";
              } else if (submitted && chosen && !isAnswer) {
                style = "border-[#B91C1C] bg-[#FEF2F2] text-[#991B1B]";
              } else if (chosen) {
                style = "border-[#0F172A] bg-[#0F172A] text-white";
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={submitted}
                  onClick={() => setSelectedOption(idx)}
                  className={`rounded-xl border px-4 py-3 text-left text-[13px] font-medium transition-colors ${style}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {!submitted ? (
              <button
                type="button"
                disabled={selectedOption === null || saving}
                onClick={handleCheckSubmit}
                className="btn-primary rounded-xl px-4 py-2 text-[13px] font-medium disabled:opacity-40"
              >
                Check answer & mark complete
              </button>
            ) : (
              <div
                className={`flex w-full items-start gap-2.5 rounded-xl border p-4 text-[13px] ${
                  isCorrect
                    ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]"
                    : "border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]"
                }`}
              >
                {isCorrect ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <div>
                  <p className="font-semibold">
                    {isCorrect ? "Spot on!" : "Good attempt — review the reasoning:"}
                  </p>
                  <p className="mt-0.5">{lesson.quickCheck.explanation}</p>
                </div>
              </div>
            )}

            {submitted && activeIndex < lessons.length - 1 && (
              <button
                type="button"
                onClick={() => selectLesson(activeIndex + 1)}
                className="btn-copper inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-medium"
              >
                Next visual lesson
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
