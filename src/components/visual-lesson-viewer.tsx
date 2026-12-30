"use client";

import React, { useState } from "react";
import { ArrowRight, Check, CheckCircle2 } from "lucide-react";
import { QuestionCheck } from "./question-check";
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
            <div className="h-full rounded-xl border border-line bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-semibold text-brand">
                  {step.step}
                </span>
                <span className="rounded bg-soft px-1.5 py-0.5 text-[15px] font-medium text-muted border border-line">
                  {step.badge}
                </span>
              </div>
              <p className="mt-2.5 text-[15px] font-bold text-ink">
                {step.label}
              </p>
              <p className="mt-1 text-[14px] leading-relaxed text-muted">
                {step.detail}
              </p>
            </div>
            {i < payload.steps.length - 1 && (
              <ArrowRight className="mx-auto my-1 h-4 w-4 rotate-90 text-muted md:hidden" />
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
        <div className="rounded-xl border border-line bg-white p-5">
          <p className="text-[14px] font-semibold text-ink">
            {payload.leftTitle}
          </p>
          <p className="mt-0.5 text-[14px] text-muted">
            {payload.leftSubtitle}
          </p>
          <ul className="mt-4 space-y-2">
            {payload.leftPoints.map((pt) => (
              <li
                key={pt}
                className="flex items-start gap-2 text-[15px] text-muted"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-muted" />
                {pt}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-brand/30 bg-brand-soft p-5">
          <p className="text-[14px] font-semibold text-brand-dark">
            {payload.rightTitle}
          </p>
          <p className="mt-0.5 text-[14px] text-brand">
            {payload.rightSubtitle}
          </p>
          <ul className="mt-4 space-y-2">
            {payload.rightPoints.map((pt) => (
              <li
                key={pt}
                className="flex items-start gap-2 text-[15px] text-brand-dark"
              >
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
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
        <div className="rounded-xl bg-ink px-5 py-6 text-center text-white">
          <p className="text-[15px] font-medium tracking-tight sm:text-[17px]">
            {payload.equation}
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {payload.parts.map((part) => (
            <div
              key={part.symbol}
              className="rounded-xl border border-line bg-white p-4"
            >
              <p className="text-[14px] font-semibold text-brand">
                {part.symbol}
              </p>
              <p className="mt-1 text-[14px] leading-relaxed text-muted">
                {part.meaning}
              </p>
            </div>
          ))}
        </div>
        <div className="rounded-xl bg-soft px-4 py-3 text-[15px] text-ink">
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
            className="flex flex-col gap-1 rounded-xl border border-line bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
            style={{
              borderLeftWidth: "4px",
              borderLeftColor:
                idx === 0 ? "#14201b" : idx === 1 ? "#0f6b3c" : idx === 2 ? "#5c9c78" : "#a9b7af",
            }}
          >
            <span className="text-[14px] font-semibold text-ink">
              {layer.tier}
            </span>
            <span className="text-[15px] text-muted sm:text-right">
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
          className="rounded-xl border border-line bg-white p-5"
        >
          <div className="flex items-start justify-between gap-2">
            <h4 className="text-[14px] font-semibold text-ink">
              {cell.title}
            </h4>
            <span className="rounded-full bg-soft px-2 py-0.5 text-[15px] font-medium text-brand border border-line">
              {cell.tag}
            </span>
          </div>
          <p className="mt-1.5 text-[14px] font-medium text-brand">
            {cell.metric}
          </p>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">
            {cell.body}
          </p>
        </div>
      ))}
    </div>
  );
}

export function VisualLessonViewer({ lessons, initialProgress }: { lessons: LearningLesson[]; initialProgress: LessonProgressMap }) {
  const [done, setDone] = useState(() => new Set(lessons.filter((l) => initialProgress[l.slug]?.completed).map((l) => l.slug)));
  const [index, setIndex] = useState(() => Math.max(0, lessons.findIndex((l) => !initialProgress[l.slug]?.completed)));
  const [round, setRound] = useState(0);
  const [state, setState] = useState<"open" | "right" | "wrong">("open");
  const [unsaved, setUnsaved] = useState(false);
  const lesson = lessons[index];
  if (!lesson) return <p className="text-muted">No lessons here yet.</p>;

  function open(i: number) {
    setIndex(i);
    setState("open");
    setRound((r) => r + 1);
    window.scrollTo(0, 0);
  }

  async function answered(correct: boolean) {
    setState(correct ? "right" : "wrong");
    if (correct) setDone((d) => new Set(d).add(lesson.slug));
    const res = await fetch("/api/learning/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lessonSlug: lesson.slug, checkPassed: correct }),
    }).catch(() => null);
    setUnsaved(!res?.ok);
  }

  return (
    <div>
      <nav className="flex flex-wrap gap-2" aria-label="Lessons">
        {lessons.map((l, i) => (
          <button key={l.slug} type="button" aria-pressed={i === index} className="choice !w-auto font-semibold" onClick={() => open(i)}>
            {l.title}
            {done.has(l.slug) && <Check className="ml-2 inline h-4 w-4 text-brand" aria-label="done" />}
          </button>
        ))}
      </nav>
      <article className="mt-8">
        <h2 className="text-[26px] font-bold tracking-tight">{lesson.title}</h2>
        <p className="mt-2 max-w-2xl text-[17px] leading-relaxed">{lesson.conceptSummary}</p>
        <div className="mt-6 rounded-xl bg-soft p-3 sm:p-5"><VisualDiagram lesson={lesson} /></div>
        <h3 className="mt-8 text-[19px] font-bold">Remember</h3>
        <ul className="mt-2 max-w-2xl list-disc space-y-1.5 pl-5 text-[16px]">{lesson.keyTakeaways.map((t) => <li key={t}>{t}</li>)}</ul>
        <div className="mt-9 max-w-2xl border-t border-line pt-7">
          <QuestionCheck
            key={`${lesson.slug}-${round}`}
            question={{ id: lesson.slug, prompt: lesson.quickCheck.question, options: lesson.quickCheck.options, correctIndex: lesson.quickCheck.correctIndex, explanation: lesson.quickCheck.explanation }}
            onAnswered={answered}
          />
          {unsaved && <p className="note note-warn mt-3">This wasn’t saved. Check your connection.</p>}
          {state === "wrong" && <button type="button" className="btn btn-quiet mt-4" onClick={() => { setRound((r) => r + 1); setState("open"); }}>Try the question again</button>}
          {state === "right" && index < lessons.length - 1 && <button type="button" className="btn btn-main mt-4" onClick={() => open(index + 1)}>Next lesson</button>}
        </div>
      </article>
    </div>
  );
}
