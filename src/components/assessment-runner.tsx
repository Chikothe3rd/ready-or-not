"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { wordCount, MIN_WORDS, type Answer } from "@/lib/scoring";
import { shuffled } from "@/lib/shuffle";

interface Item {
  id: string;
  itemType: "mcq" | "sjt_best_worst" | "short_response" | "essay_prompt";
  prompt: string;
  stimulus?: string;
  options?: string[];
}
interface Bank { slug: string; title: string; items: Item[] }

export interface BankCard {
  slug: string;
  title: string;
  disciplineSlug?: string;
  timeLimitSeconds: number;
  itemCount: number;
  benchmarkPct: number;
  description: string;
}

interface Result {
  saved: boolean;
  attempt: { accuracyPct: number; avgSecondsPerItem: number };
  meetsBenchmark: boolean;
  benchmarkPct: number;
  breakdown: Array<{
    itemId: string; prompt: string; itemType: Item["itemType"]; options?: string[]; answer: Answer;
    score: number; maxScore: number; isCorrect: boolean; explanation: string;
    correctIndex?: number; bestIndex?: number; worstIndex?: number; points?: { hit: string[]; missed: string[] };
  }>;
}

const now = () => Date.now();
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

function answered(item: Item, a?: Answer) {
  if (item.itemType === "mcq") return a?.selectedIndex !== undefined;
  if (item.itemType === "sjt_best_worst") return a?.bestIndex !== undefined && a?.worstIndex !== undefined;
  return wordCount(a?.textResponse ?? "") >= MIN_WORDS;
}

export function AssessmentRunner({ banks, highlight }: { banks: BankCard[]; highlight?: string }) {
  const [bank, setBank] = useState<Bank | null>(null);
  const [order, setOrder] = useState<Record<string, number[]>>({});
  const [attemptId, setAttemptId] = useState("");
  const [endsAt, setEndsAt] = useState(0);
  const [left, setLeft] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const started = useRef(0);
  const sent = useRef(false);

  async function start(slug: string) {
    setBusy(slug);
    setError("");
    const res = await fetch("/api/assessments/start", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bankSlug: slug }) }).catch(() => null);
    const data = await res?.json().catch(() => null);
    setBusy("");
    if (!res?.ok || !data) return setError("The test didn’t load. Check your connection and try again.");
    const items: Item[] = data.bank.items;
    // The best answer must not always sit in the same place.
    setOrder(Object.fromEntries(items.map((i) => [i.id, shuffled((i.options ?? []).map((_, n) => n))])));
    started.current = now();
    sent.current = false;
    // Count from this device's clock, which may differ from the server's.
    const seconds = banks.find((b) => b.slug === slug)!.timeLimitSeconds;
    setEndsAt(now() + seconds * 1000);
    setLeft(seconds);
    setAnswers({});
    setIndex(0);
    setResult(null);
    setAttemptId(data.attemptId);
    setBank(data.bank);
    window.scrollTo(0, 0);
  }

  const submit = useCallback(async () => {
    if (!bank || sent.current) return;
    sent.current = true;
    setBusy("submit");
    setError("");
    const res = await fetch("/api/assessments/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ attemptId, bankSlug: bank.slug, elapsedSeconds: Math.max(1, Math.round((Date.now() - started.current) / 1000)), answers }),
    }).catch(() => null);
    const data = await res?.json().catch(() => null);
    setBusy("");
    if (res?.ok && data) {
      setResult(data);
      window.scrollTo(0, 0);
    } else {
      sent.current = false;
      setError("Your answers are still here, but they weren’t sent. Check your connection and press Finish again.");
    }
  }, [answers, attemptId, bank]);

  const running = Boolean(bank && !result);
  const timeUp = running && left === 0;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setLeft(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))), 500);
    return () => clearInterval(timer);
  }, [running, endsAt]);

  // eslint-disable-next-line react-hooks/exhaustive-deps -- sends once, when time runs out
  useEffect(() => { if (timeUp) void submit(); }, [timeUp]);

  useEffect(() => {
    if (!running) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [running]);

  if (!bank) {
    const ordered = [...banks].sort((a, b) => Number(b.slug === highlight) - Number(a.slug === highlight));
    return (
      <>
        {error && <p className="note note-bad mb-4" role="alert">{error}</p>}
        <ul className="divide-y divide-line border-y border-line">
          {ordered.map((b) => (
            <li key={b.slug} className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-[18px] font-bold">{b.title}</h2>
                <p className="text-[15px] text-muted">{b.description}</p>
                <p className="mt-1 text-[14px]">{b.itemCount === 1 ? "1 essay" : `${b.itemCount} questions`}, {Math.round(b.timeLimitSeconds / 60)} minutes. Aim for {b.benchmarkPct}%.</p>
              </div>
              <button type="button" className={`btn shrink-0 ${b.slug === highlight ? "btn-main" : "btn-quiet"}`} disabled={busy !== ""} onClick={() => start(b.slug)}>{busy === b.slug ? "Loading…" : "Start"}<span className="sr-only"> {b.title}</span></button>
            </li>
          ))}
        </ul>
      </>
    );
  }

  if (result) {
    const { attempt } = result;
    return (
      <div className="max-w-3xl">
        <h2 className="text-[17px] font-semibold text-muted">{bank.title}</h2>
        <p className="mt-1 text-[56px] font-extrabold leading-none">{attempt.accuracyPct}%</p>
        <p className={`mt-3 text-[17px] font-semibold ${result.meetsBenchmark ? "text-brand" : "text-warn"}`}>
          {result.meetsBenchmark ? `You reached the ${result.benchmarkPct}% target.` : `The target is ${result.benchmarkPct}%. Read the answers below, then try again tomorrow.`}
        </p>
        <p className="text-[15px] text-muted">About {attempt.avgSecondsPerItem} seconds a question.</p>
        {!result.saved && <p className="note note-warn mt-4">This result wasn’t saved to your account.</p>}
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" className="btn btn-main" onClick={() => start(bank.slug)} disabled={busy !== ""}>Try again</button>
          <button type="button" className="btn btn-quiet" onClick={() => { setBank(null); setResult(null); }}>Choose another test</button>
          <Link href="/readiness" className="btn btn-quiet">See my progress</Link>
        </div>
        <ol className="mt-9 space-y-7">
          {result.breakdown.map((r, i) => (
            <li key={r.itemId}>
              <div className="flex gap-3">
                <span className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-white ${r.isCorrect ? "bg-brand" : "bg-bad"}`}>{r.isCorrect ? <Check className="h-4 w-4" aria-label="Correct" /> : <X className="h-4 w-4" aria-label="Not correct" />}</span>
                <h3 className="text-[17px] font-bold leading-snug">{i + 1}. {r.prompt}</h3>
              </div>
              <div className="mt-3 space-y-2 pl-10 text-[15px]">
                {r.itemType === "mcq" && r.options && (<>
                  {!r.isCorrect && <p><span className="text-muted">You chose:</span> {r.answer.selectedIndex === undefined ? "nothing" : r.options[r.answer.selectedIndex]}</p>}
                  <p><span className="text-muted">Answer:</span> <strong>{r.options[r.correctIndex!]}</strong></p>
                </>)}
                {r.itemType === "sjt_best_worst" && r.options && (<>
                  <p><strong className="text-brand">Best:</strong> {r.options[r.bestIndex!]}{r.answer.bestIndex !== r.bestIndex && <span className="text-muted"> (you chose “{r.answer.bestIndex === undefined ? "nothing" : r.options[r.answer.bestIndex]}”)</span>}</p>
                  <p><strong className="text-bad">Worst:</strong> {r.options[r.worstIndex!]}{r.answer.worstIndex !== r.worstIndex && <span className="text-muted"> (you chose “{r.answer.worstIndex === undefined ? "nothing" : r.options[r.answer.worstIndex]}”)</span>}</p>
                </>)}
                {r.points && (<>
                  <p>{r.points.hit.length ? <>You touched on: <strong>{r.points.hit.join(", ")}</strong>.</> : "None of the key ideas were found."}</p>
                  <p className="text-muted">This score only looks for key words. It can’t judge your argument, so compare your answer with the points below or ask someone to read it.</p>
                </>)}
                <p className="note">{r.explanation}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  const item = bank.items[index];
  const a = answers[item.id] ?? {};
  const put = (next: Answer) => setAnswers((all) => ({ ...all, [item.id]: { ...all[item.id], ...next } }));
  const done = bank.items.filter((i) => answered(i, answers[i.id])).length;
  const last = index === bank.items.length - 1;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="sticky top-16 z-20 -mx-4 flex items-center justify-between gap-3 border-b border-line bg-white px-4 py-3">
        <span className="font-semibold">{bank.items.length > 1 ? `Question ${index + 1} of ${bank.items.length}` : bank.title}</span>
        <span role="timer" className={`text-[20px] font-bold tabular-nums ${left < 60 ? "text-bad" : ""}`}><span className="sr-only">Time left </span>{clock(left)}</span>
      </div>
      {error && <p className="note note-bad mt-4" role="alert">{error}</p>}

      <div className="py-7">
        {item.stimulus && <p className="note mb-5 text-[16px] leading-relaxed">{item.stimulus.replace(/^Passage: '([\s\S]*)'$/, "$1")}</p>}
        <h2 className="text-[20px] font-bold leading-snug">{item.prompt}</h2>

        {item.itemType === "mcq" && item.options && (
          <div className="mt-5 grid gap-2">
            {order[item.id].map((n) => <button key={n} type="button" className="choice" aria-pressed={a.selectedIndex === n} onClick={() => put({ selectedIndex: n })}>{item.options![n]}</button>)}
          </div>
        )}

        {item.itemType === "sjt_best_worst" && item.options && (
          <>
            <p className="mt-2 text-[15px] text-muted">Mark one as best and one as worst.</p>
            <ul className="mt-4 space-y-2.5">
              {order[item.id].map((n) => (
                <li key={n} className="panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-[15px] leading-relaxed">{item.options![n]}</span>
                  <span className="flex shrink-0 gap-2">
                    <button type="button" aria-pressed={a.bestIndex === n} className={`btn !px-4 ${a.bestIndex === n ? "btn-main" : "btn-quiet"}`} onClick={() => put({ bestIndex: n, ...(a.worstIndex === n ? { worstIndex: undefined } : {}) })}>Best</button>
                    <button type="button" aria-pressed={a.worstIndex === n} className={`btn !px-4 ${a.worstIndex === n ? "bg-bad text-white" : "btn-quiet"}`} onClick={() => put({ worstIndex: n, ...(a.bestIndex === n ? { bestIndex: undefined } : {}) })}>Worst</button>
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}

        {(item.itemType === "short_response" || item.itemType === "essay_prompt") && (
          <div className="mt-5">
            <label className="label" htmlFor="answer">Your answer</label>
            <textarea id="answer" className="field" rows={item.itemType === "essay_prompt" ? 16 : 7} maxLength={6000} value={a.textResponse ?? ""} onChange={(e) => put({ textResponse: e.target.value })} />
            <p className="mt-1 text-[14px] text-muted">{wordCount(a.textResponse ?? "")} words. At least {MIN_WORDS} are needed for a score.</p>
          </div>
        )}
      </div>

      <div className="flex justify-between gap-3">
        <button type="button" className="btn btn-quiet" disabled={index === 0} onClick={() => setIndex(index - 1)}>Back</button>
        {last ? (
          <button type="button" className="btn btn-main" disabled={busy !== ""} onClick={() => {
            const missing = bank.items.length - done;
            if (missing && !confirm(missing === 1 ? "One question isn’t finished. Finish the test anyway?" : `${missing} questions aren’t finished. Finish the test anyway?`)) return;
            void submit();
          }}>{busy === "submit" ? "Marking…" : "Finish"}</button>
        ) : (
          <button type="button" className="btn btn-main" onClick={() => setIndex(index + 1)}>Next</button>
        )}
      </div>
    </div>
  );
}
