"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { QuestionCheck } from "./question-check";
import { chooseStart, START_ACTIONS, type Area, type StartWith, type Worry } from "@/lib/onboarding";
import type { StarterQuestion } from "@/lib/starter-check";
import { countdown, formatDate } from "@/lib/plan";

interface Job {
  slug: string; name: string; title: string; fields: string[]; closesOn: string | null;
  papers: Array<{ code: string; label: string; stored: boolean }>;
  ticked: string[];
}
type Step = "field" | "job" | "papers" | "worry" | "check" | "done";

const WORRIES: Array<[Worry, string, string]> = [
  ["tests", "The tests", "Numbers, reading and logic against the clock"],
  ["interviews", "The interview", "Finding the right words under pressure"],
  ["documents", "The paperwork", "Getting every document in on time"],
  ["unsure", "I don’t know yet", "Nobody has told me what to expect"],
];
const AREA_NAMES: Record<Area, string> = { numbers: "Numbers", reasoning: "Reading and logic", field: "Your field" };

const send = (url: string, method: string, body: object) =>
  fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

export function StartForm({ tracks, programmes, initialName, initialField, returning, today }: {
  tracks: Array<{ slug: string; name: string; check: StarterQuestion[] }>; programmes: Job[];
  initialName: string; initialField: string; returning: boolean; today: string;
}) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("field");
  const [name, setName] = useState(initialName);
  const [field, setField] = useState(initialField);
  const [jobSlug, setJobSlug] = useState("");
  const [ticked, setTicked] = useState<string[]>([]);
  const [worry, setWorry] = useState<Worry | "">("");
  const [question, setQuestion] = useState(-1);
  const [answered, setAnswered] = useState(false);
  const [scores, setScores] = useState<Partial<Record<Area, number>>>({});
  const [startWith, setStartWith] = useState<StartWith>("speaking");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const jobs = programmes.filter((p) => p.fields.includes(field)).sort((a, b) => (a.closesOn ?? "9").localeCompare(b.closesOn ?? "9"));
  const job = jobs.find((p) => p.slug === jobSlug);
  const check = tracks.find((t) => t.slug === field)?.check ?? [];
  const steps: Step[] = ["field", "job", ...(job ? (["papers"] as const) : []), "worry", "check"];
  const at = steps.indexOf(step);
  const has = (code: string) => ticked.includes(code) || Boolean(job?.papers.find((p) => p.code === code)?.stored);

  useEffect(() => {
    if (moved.current) { heading.current?.focus(); window.scrollTo(0, 0); }
    moved.current = true;
  }, [step, question]);

  const go = (to: Step) => { setError(""); setStep(to); };

  function chooseJob(slug: string) {
    setJobSlug(slug);
    setTicked(programmes.find((p) => p.slug === slug)?.ticked ?? []);
  }

  async function finish(result = scores) {
    setBusy(true);
    setError("");
    const first = chooseStart({ worry: worry || "unsure", hasJob: Boolean(job), papersLeft: job ? job.papers.filter((p) => !has(p.code)).length : 0, scores: result });
    try {
      // The plan goes first. Once the profile says setup is finished, it must be true.
      if (job && !(await send("/api/applications/plan", "POST", { programmeSlug: job.slug, ticked })).ok) throw new Error();
      const profile = { primaryDisciplineSlug: field, onboarded: true, startWith: first, ...(name.trim() ? { fullName: name.trim() } : {}) };
      if (!(await send("/api/profile", "PATCH", profile)).ok) throw new Error();
      setStartWith(first);
      setStep("done");
    } catch {
      setError("That didn’t save. Check your connection and try again.");
    }
    setBusy(false);
  }

  if (step === "done") {
    const action = START_ACTIONS[startWith];
    const left = job?.papers.filter((p) => !has(p.code)).length ?? 0;
    const areas = (Object.keys(scores) as Area[]).map((a) => [a, scores[a]!] as const);
    return (
      <div className="mx-auto max-w-xl">
        <h1 ref={heading} tabIndex={-1} className="text-[32px] font-bold leading-tight tracking-tight outline-none">{name.trim() ? `You’re set, ${name.trim().split(" ")[0]}` : "You’re set"}</h1>
        {(job || areas.length > 0) && (
          <dl className="mt-6 divide-y divide-line border-y border-line text-[16px]">
            {job && <div className="flex justify-between gap-4 py-3"><dt>{job.name}</dt><dd className="text-right font-bold">{job.closesOn ? countdown(today, job.closesOn) : "No date confirmed"}</dd></div>}
            {job && <div className="flex justify-between gap-4 py-3"><dt>Papers</dt><dd className="font-bold">{left ? `${left} still to get` : "All ready"}</dd></div>}
            {areas.map(([a, score]) => <div key={a} className="flex justify-between gap-4 py-3"><dt>{AREA_NAMES[a]}</dt><dd className="font-bold">{score} of 2 correct</dd></div>)}
          </dl>
        )}
        <section className="mt-6 rounded-xl bg-brand p-6 text-white">
          <h2 className="text-[22px] font-bold">Start here: {action.title.charAt(0).toLowerCase() + action.title.slice(1)}</h2>
          <p className="mt-1 text-[16px] text-white/90">{action.why}</p>
          <Link href={action.href(job?.slug)} className="btn mt-5 bg-white text-brand-dark hover:bg-brand-soft">{action.cta}</Link>
        </section>
        <button type="button" className="btn btn-quiet mt-4 w-full" onClick={() => { router.push("/dashboard"); router.refresh(); }}>Go to Today</button>
      </div>
    );
  }

  const title: Record<Exclude<Step, "done">, string> = {
    field: returning ? "Change your setup" : "What did you study?",
    job: "Which job are you aiming for?",
    papers: "Which papers do you already have?",
    worry: "What worries you most?",
    check: question < 0 ? "Ready for six quick questions?" : `Question ${question + 1} of ${check.length}`,
  };

  return (
    <div className="mx-auto max-w-xl">
      <p className="text-[14px] text-muted">Step {at + 1} of {steps.length}</p>
      <div className="mb-7 mt-2 flex gap-1.5" aria-hidden>
        {steps.map((s, i) => <span key={s} className={`h-1.5 flex-1 rounded-full ${i <= at ? "bg-brand" : "bg-line"}`} />)}
      </div>
      <h1 ref={heading} tabIndex={-1} className="text-[28px] font-bold leading-tight tracking-tight outline-none sm:text-[32px]">{title[step]}</h1>

      {step === "field" && (
        <div className="mt-6 space-y-6">
          <div role="group" aria-label="What did you study?" className="grid gap-2">
            {tracks.map((t) => <button key={t.slug} type="button" className="choice" aria-pressed={field === t.slug} onClick={() => { if (field !== t.slug) { setField(t.slug); setJobSlug(""); setScores({}); setQuestion(-1); } }}>{t.name}</button>)}
          </div>
          <div><label className="label" htmlFor="first-name">Your name (optional)</label><input id="first-name" className="field" maxLength={100} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></div>
        </div>
      )}

      {step === "job" && (
        <div role="group" aria-label="Which job are you aiming for?" className="mt-6 grid gap-2">
          {jobs.map((p) => (
            <button key={p.slug} type="button" className="choice" aria-pressed={jobSlug === p.slug} onClick={() => chooseJob(p.slug)}>
              <span className="flex flex-wrap justify-between gap-x-3"><strong>{p.name}</strong>{p.closesOn && <span className="text-[14px] font-semibold text-warn">Closes {formatDate(p.closesOn)}</span>}</span>
              <span className="text-[14px] text-muted">{p.title}</span>
            </button>
          ))}
          <button type="button" className="choice" aria-pressed={jobSlug === ""} onClick={() => chooseJob("")}><strong>I’m not sure yet</strong><span className="block text-[14px] text-muted">You can still practice, and pick one later</span></button>
        </div>
      )}

      {step === "papers" && job && (
        <>
          <p className="mt-2 text-[16px] text-muted">{job.name} asks for these. Tick only what you have in your hands today.</p>
          <ul className="mt-5 divide-y divide-line border-y border-line">
            {job.papers.map((p) => (
              <li key={p.code}><label className="flex min-h-13 cursor-pointer items-center gap-3 py-3 text-[16px]">
                <input type="checkbox" className="h-5 w-5 shrink-0 accent-brand" checked={has(p.code)} disabled={p.stored} onChange={(e) => setTicked((t) => (e.target.checked ? [...t, p.code] : t.filter((c) => c !== p.code)))} />{p.label}
              </label></li>
            ))}
          </ul>
        </>
      )}

      {step === "worry" && (
        <div role="group" aria-label="What worries you most?" className="mt-6 grid gap-2">
          {WORRIES.map(([value, label, text]) => <button key={value} type="button" className="choice" aria-pressed={worry === value} onClick={() => setWorry(value)}><strong>{label}</strong><span className="block text-[14px] text-muted">{text}</span></button>)}
        </div>
      )}

      {step === "check" && question < 0 && (
        <p className="mt-3 text-[17px] leading-relaxed text-muted">About three minutes, with no timer. Wrong answers are useful, because they show where to start. The result isn’t part of your progress score.</p>
      )}
      {step === "check" && question >= 0 && (
        <div className="mt-6">
          <QuestionCheck key={check[question].id} question={check[question]} onAnswered={(right) => {
            const area = check[question].area;
            setAnswered(true);
            setScores((s) => ({ ...s, [area]: (s[area] ?? 0) + (right ? 1 : 0) }));
          }} />
        </div>
      )}

      {error && <p className="note note-bad mt-5" role="alert">{error}</p>}

      <div className="mt-8 flex flex-wrap items-center gap-3">
        {step === "check" ? (
          question < 0 ? (
            <>
              <button type="button" className="btn btn-main" disabled={busy} onClick={() => { setScores({}); setAnswered(false); setQuestion(0); }}>Start the questions</button>
              <button type="button" className="btn btn-quiet" disabled={busy} onClick={() => finish({})}>{busy ? "Saving…" : "Skip them"}</button>
            </>
          ) : (
            <button type="button" className="btn btn-main" disabled={!answered || busy} onClick={() => {
              if (question === check.length - 1) return void finish();
              setAnswered(false);
              setQuestion(question + 1);
            }}>{busy ? "Saving…" : question === check.length - 1 ? "See where to start" : "Next question"}</button>
          )
        ) : (
          <button type="button" className="btn btn-main" disabled={(step === "field" && !field) || (step === "worry" && !worry)} onClick={() => go(steps[at + 1])}>Continue</button>
        )}
        {at > 0 && question < 0 && <button type="button" className="btn btn-quiet" disabled={busy} onClick={() => go(steps[at - 1])}>Back</button>}
      </div>
    </div>
  );
}
