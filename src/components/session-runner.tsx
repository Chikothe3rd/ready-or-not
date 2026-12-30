"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FlipCard } from "./flashcards";
import { QuestionCheck } from "./question-check";
import { SpokenAnswer } from "./speaking-practice";
import { deviceStore, savePractice } from "@/lib/practice/client";
import type { DailySession } from "@/lib/session";

const PARTS = ["Quick questions", "One answer aloud", "Cards"];

export function SessionRunner({ session: given, today, round }: { session: DailySession; today: string; round: number }) {
  // Saving a result refreshes the server's choice, so keep the session this visit began with.
  const [session] = useState(given);
  const [step, setStep] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [known, setKnown] = useState(0);
  const [failed, setFailed] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const q = session.questions.length;
  const total = q + 1 + session.cards.length;
  const part = step < q ? 0 : step === q ? 1 : 2;
  const finished = step >= total;

  useEffect(() => {
    if (step > 0) top.current?.focus();
    if (finished) deviceStore.set("session", today);
  }, [step, finished, today]);

  function next() {
    setAnswered(false);
    setStep((s) => s + 1);
  }

  if (finished) {
    return (
      <div className="mx-auto max-w-xl" ref={top} tabIndex={-1}>
        <h1 className="text-[32px] font-bold tracking-tight">Session done</h1>
        <dl className="mt-6 divide-y divide-line border-y border-line text-[17px]">
          <div className="flex justify-between py-3"><dt>Quick questions</dt><dd className="font-bold">{correct} of {q} correct</dd></div>
          <div className="flex justify-between py-3"><dt>Spoken answer</dt><dd className="font-bold">Done</dd></div>
          <div className="flex justify-between py-3"><dt>Cards</dt><dd className="font-bold">{known} of {session.cards.length} known</dd></div>
        </dl>
        {failed && <p className="note note-warn mt-4">Some results weren’t saved. Check your connection next time.</p>}
        <p className="mt-5 text-[16px] text-muted">{correct < q - 1 ? "Try a full timed test next, to find the weak spot." : "Try a full mock interview next."}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/dashboard" className="btn btn-main">Back to Today</Link>
          <Link href={correct < q - 1 ? "/train/aptitude" : "/train/interviews"} className="btn btn-quiet">{correct < q - 1 ? "Take a timed test" : "Do a mock interview"}</Link>
          <Link href={`/session?again=${round + 1}`} className="btn btn-quiet">Another session</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-2 flex items-center justify-between text-[14px]">
        <h1 className="font-bold">{PARTS[part]}</h1>
        <span className="text-muted">{step + 1} of {total}</span>
      </div>
      <div className="mb-8 h-2 overflow-hidden rounded-full bg-soft" role="progressbar" aria-label="Session progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={step}>
        <div className="h-full rounded-full bg-brand transition-[width] duration-300" style={{ width: `${(step / total) * 100}%` }} />
      </div>

      <div ref={top} tabIndex={-1} className="outline-none">
        {part === 0 && (
          <>
            <QuestionCheck key={step} question={session.questions[step]} onAnswered={(ok) => { setAnswered(true); if (ok) setCorrect((c) => c + 1); }} />
            {answered && <button type="button" className="btn btn-main mt-5 w-full sm:w-auto" onClick={next}>Next</button>}
          </>
        )}
        {part === 1 && (
          <SpokenAnswer question={session.spoken} onRated={async (r) => { next(); if (!(await savePractice("speaking", session.spoken.id, r))) setFailed(true); }} />
        )}
        {part === 2 && (
          <FlipCard key={step} card={session.cards[step - q - 1]} onResult={async (r) => { const card = session.cards[step - q - 1]; if (r === 2) setKnown((k) => k + 1); next(); if (!(await savePractice("card", card.id, r))) setFailed(true); }} />
        )}
      </div>
    </div>
  );
}
