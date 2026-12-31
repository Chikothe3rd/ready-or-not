"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { DisciplineTrack, Programme } from "@/lib/types";
import type { StoredDocSummary } from "@/lib/data/store";
import type { ExtractedClaim, InterviewEvaluationResult } from "@/lib/ai/engine";
import { deviceStore } from "@/lib/practice/client";

interface Turn { role: "interviewer" | "candidate"; personaName: string; text: string }

const MODES = [
  { value: "screening", label: "Screening: who you are and why this job" },
  { value: "technical", label: "Technical: your field" },
  { value: "panel", label: "Panel: three interviewers" },
  { value: "final", label: "Final: senior manager" },
  { value: "statement_defence", label: "Defend your personal statement" },
] as const;
const GOAL = 5;

const post = async (url: string, body: object) => {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  const data = await res?.json().catch(() => null);
  return res?.ok ? { data } : { error: (data?.error as string) ?? "That didn’t go through. Check your connection and try again." };
};

export function InterviewCentreClient({ tracks, programmes, vaultDocs, initialMode, initialDisciplineSlug, initialProgrammeSlug, signedIn }: {
  tracks: DisciplineTrack[]; programmes: Programme[]; vaultDocs: StoredDocSummary[];
  initialMode?: string; initialDisciplineSlug: string; initialProgrammeSlug?: string; signedIn: boolean;
}) {
  const [mode, setMode] = useState<string>(MODES.find((m) => m.value === initialMode)?.value ?? "screening");
  const [disciplineSlug, setDisciplineSlug] = useState(initialDisciplineSlug);
  const [programmeSlug, setProgrammeSlug] = useState(programmes.find((p) => p.slug === initialProgrammeSlug)?.slug ?? "");
  const [difficulty, setDifficulty] = useState("graduate");
  const [cvText, setCvText] = useState("");
  const [statementText, setStatementText] = useState("");
  const [statementSubmitted, setStatementSubmitted] = useState(false);
  const [sessionId, setSessionId] = useState("");
  const [claims, setClaims] = useState<ExtractedClaim[]>([]);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [evaluation, setEvaluation] = useState<InterviewEvaluationResult | null>(null);
  const end = useRef<HTMLDivElement>(null);

  const programme = programmes.find((p) => p.slug === programmeSlug);
  const noAi = programme?.aiWritingPolicy === "strictly_prohibited";
  const defending = mode === "statement_defence";
  const answers = turns.filter((t) => t.role === "candidate").length;

  useEffect(() => {
    const cv = vaultDocs.find((d) => d.documentType === "cv");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- guests' CV text lives in localStorage
    if (cv) setCvText((t) => t || cv.textSummary || deviceStore.get(`doc_${cv.id}`));
  }, [vaultDocs]);
  useEffect(() => { if (turns.length > 1) end.current?.scrollIntoView({ block: "nearest" }); }, [turns]);

  const shared = { mode, difficulty, disciplineSlug, programmeSlug: programmeSlug || undefined, cvText: cvText.slice(0, 8000) };
  const history = turns.map(({ role, personaName, text }) => ({ role, personaName, text }));

  async function start(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { data, error } = await post("/api/interviews/session", { ...shared, statementText: defending ? statementText : undefined, statementSubmitted });
    setBusy(false);
    if (error) return setError(error);
    setSessionId(data.sessionId);
    setClaims(data.claims ?? []);
    setTurns([{ role: "interviewer", personaName: data.openingTurn.personaName, text: data.openingTurn.text }]);
    window.scrollTo(0, 0);
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const message = input.trim();
    if (!message || busy) return;
    setBusy(true);
    setError("");
    setInput("");
    setTurns((t) => [...t, { role: "candidate", personaName: "You", text: message }]);
    const { data, error } = await post("/api/interviews/chat", { ...shared, sessionId, claims, history, candidateMessage: message });
    setBusy(false);
    if (error) {
      setTurns((t) => t.slice(0, -1));
      setInput(message);
      return setError(error);
    }
    setTurns((t) => [...t, { role: "interviewer", personaName: data.personaName, text: data.reply }]);
  }

  async function finish() {
    setBusy(true);
    setError("");
    const { data, error } = await post("/api/interviews/evaluate", { ...shared, sessionId, history });
    setBusy(false);
    if (error) return setError(error);
    setEvaluation(data.evaluation);
    window.scrollTo(0, 0);
  }

  function reset() {
    setSessionId("");
    setTurns([]);
    setEvaluation(null);
    setError("");
    setInput("");
  }

  if (evaluation) {
    const s = evaluation.axisScores;
    const axes: Array<[string, number]> = [["What you did yourself", s.authenticityOwnership], ["Reasons and trade-offs", s.firstPrinciplesReasoning], ["Facts and numbers", s.technicalAccuracy], ["Handling pushback", s.adaptabilityUnderPushback], ["Clear and the right length", s.communicationClarity]];
    return (
      <div className="max-w-3xl">
        <p className="text-[56px] font-extrabold leading-none">{evaluation.overallScore}<span className="text-[22px] font-semibold text-muted"> / 100</span></p>
        <p className="mt-3 text-[16px] leading-relaxed">{evaluation.evaluatorMode === "gateway" && <strong>Marked by AI, which can be wrong. </strong>}{evaluation.summaryFeedback}</p>
        <dl className="mt-6 space-y-3">
          {axes.map(([label, value]) => (
            <div key={label} className="grid grid-cols-[1fr_48px] items-center gap-x-4 sm:grid-cols-[230px_1fr_48px]">
              <dt className="text-[15px] font-semibold">{label}</dt>
              <dd className="order-3 col-span-2 h-2.5 rounded-full bg-soft sm:order-none sm:col-span-1"><div className="h-full rounded-full bg-brand" style={{ width: `${(value / 4) * 100}%` }} /></dd>
              <dd className="text-right text-[15px] font-bold tabular-nums">{value} / 4</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 grid gap-7 sm:grid-cols-2">
          <div><h2 className="text-[18px] font-bold">What worked</h2><ul className="mt-2 list-disc space-y-1.5 pl-5">{evaluation.strengths.map((x) => <li key={x}>{x}</li>)}</ul></div>
          <div><h2 className="text-[18px] font-bold">Work on this next</h2><ul className="mt-2 list-disc space-y-1.5 pl-5">{evaluation.weaknesses.map((x) => <li key={x}>{x}</li>)}</ul></div>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" className="btn btn-main" onClick={reset}>New interview</button>
          <Link href="/train/speaking" className="btn btn-quiet">Now answer aloud</Link>
          <Link href="/readiness" className="btn btn-quiet">See my progress</Link>
        </div>
      </div>
    );
  }

  if (!sessionId) {
    return (
      <form onSubmit={start} className="max-w-2xl space-y-6">
        <div><label className="label" htmlFor="mode">Kind of interview</label>
          <select id="mode" className="field" value={mode} onChange={(e) => setMode(e.target.value)}>{MODES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}</select></div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div><label className="label" htmlFor="employer">Employer</label>
            <select id="employer" className="field" value={programmeSlug} onChange={(e) => setProgrammeSlug(e.target.value)}><option value="">Any employer</option>{programmes.map((p) => <option key={p.slug} value={p.slug}>{p.organisation.name}</option>)}</select></div>
          <div><label className="label" htmlFor="ifield">Your field</label>
            <select id="ifield" className="field" value={disciplineSlug} onChange={(e) => setDisciplineSlug(e.target.value)}>{tracks.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}</select></div>
        </div>
        {defending ? (
          <>
            {noAi && (
              <div className="note note-warn">
                <p>{programme.organisation.name} doesn’t allow AI to help with your statement. Submit it first. These questions come from fixed rules, and your statement isn’t sent to any AI.</p>
                <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 font-semibold"><input type="checkbox" className="h-5 w-5 accent-brand" checked={statementSubmitted} onChange={(e) => setStatementSubmitted(e.target.checked)} /> I’ve already submitted my statement</label>
              </div>
            )}
            <div><label className="label" htmlFor="statement">Your statement</label>
              <textarea id="statement" className="field" rows={8} required maxLength={8000} value={statementText} onChange={(e) => setStatementText(e.target.value)} /></div>
          </>
        ) : (
          <div><label className="label" htmlFor="cv">Your CV (optional)</label>
            <textarea id="cv" className="field" rows={6} maxLength={8000} placeholder="Paste a few lines about your projects and jobs. The questions will be about them." value={cvText} onChange={(e) => setCvText(e.target.value)} />
            <p className="mt-1 text-[14px] text-muted">{signedIn ? "AI may be used for the questions. Phone numbers, emails and NRC numbers are removed first." : "Questions follow fixed rules. Sign in for an AI interviewer that reacts to what you say."}</p></div>
        )}
        <div><label className="label" htmlFor="level">Level</label>
          <select id="level" className="field sm:max-w-xs" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}><option value="foundation">Gentle</option><option value="graduate">Normal</option><option value="competitive">Tough</option></select></div>
        {error && <p className="note note-bad" role="alert">{error}</p>}
        <button type="submit" className="btn btn-main w-full sm:w-auto" disabled={busy || (defending && noAi && !statementSubmitted)}>{busy ? "Preparing…" : "Start the interview"}</button>
      </form>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-5 flex items-center justify-between gap-3">
        <p className="text-[15px] text-muted">{answers < GOAL ? `${answers} of ${GOAL} answers${answers < 3 ? ". You can finish after three." : ""}` : "Good length. Finish when you’re ready."}</p>
        <button type="button" className={`btn ${answers >= GOAL ? "btn-main" : "btn-quiet"}`} disabled={busy || answers < 3} onClick={finish}>Finish</button>
      </div>
      <ol className="space-y-5" aria-live="polite">
        {turns.map((t, i) => (
          <li key={i} className={t.role === "candidate" ? "ml-8 sm:ml-16" : "mr-8 sm:mr-16"}>
            <p className="mb-1 text-[14px] font-semibold text-muted">{t.personaName}</p>
            <p className={`whitespace-pre-wrap rounded-xl p-4 text-[16px] leading-relaxed ${t.role === "candidate" ? "bg-brand-soft" : "bg-soft"}`}>{t.text}</p>
          </li>
        ))}
        {busy && <li className="text-muted">One moment…</li>}
      </ol>
      <div ref={end} />
      <form onSubmit={send} className="mt-6">
        <label className="label" htmlFor="reply">Your answer</label>
        <textarea id="reply" className="field" rows={5} maxLength={4000} value={input} onChange={(e) => setInput(e.target.value)} placeholder="What happened, what you did, and the result" />
        {error && <p className="note note-bad mt-2" role="alert">{error}</p>}
        <button type="submit" className="btn btn-main mt-3 w-full sm:w-auto" disabled={busy || !input.trim()}>Send answer</button>
      </form>
    </div>
  );
}
