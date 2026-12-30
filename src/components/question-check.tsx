"use client";

import { useState } from "react";

export interface QuickQuestion {
  id: string;
  prompt: string;
  stimulus?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

/** One question that shows the answer and the reason straight away. */
export function QuestionCheck({ question, onAnswered }: { question: QuickQuestion; onAnswered?: (correct: boolean) => void }) {
  const [chosen, setChosen] = useState<number | null>(null);
  const done = chosen !== null;
  const correct = chosen === question.correctIndex;

  return (
    <div>
      {question.stimulus && <p className="note mb-4 leading-relaxed">{question.stimulus}</p>}
      <p className="text-[18px] font-semibold leading-snug">{question.prompt}</p>
      <div className="mt-4 grid gap-2">
        {question.options.map((option, i) => {
          const state = !done ? "" : i === question.correctIndex ? "!border-brand !bg-brand-soft font-semibold" : i === chosen ? "!border-bad !bg-bad-soft" : "opacity-60";
          return (
            <button
              key={option}
              type="button"
              disabled={done}
              className={`choice ${state}`}
              onClick={() => {
                setChosen(i);
                onAnswered?.(i === question.correctIndex);
              }}
            >
              {option}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {done && (
          <p className={`note mt-4 leading-relaxed ${correct ? "note-good" : "note-bad"}`}>
            <strong>{correct ? "Correct." : `Not quite. The answer is “${question.options[question.correctIndex]}”.`}</strong> {question.explanation}
          </p>
        )}
      </div>
    </div>
  );
}
