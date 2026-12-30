"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ApplicationPlan } from "@/lib/data/store";
import { buildPlan, countdown } from "@/lib/plan";
import { ON_THE_DAY, QUESTIONS_TO_ASK } from "@/lib/practice/speaking";
import type { ProgrammeRequirement } from "@/lib/types";

const save = (body: object) =>
  fetch("/api/applications/plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

export function AddApplication({ slug, added }: { slug: string; added: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  if (added) return <Link href={`/applications/${slug}`} className="btn btn-main w-full">Open my plan</Link>;
  return (
    <>
      <button type="button" className="btn btn-main w-full" disabled={busy} onClick={async () => {
        setBusy(true);
        setError(false);
        const ok = await save({ programmeSlug: slug }).then((r) => r.ok).catch(() => false);
        if (ok) { router.push(`/applications/${slug}`); router.refresh(); }
        else { setBusy(false); setError(true); }
      }}>{busy ? "Adding…" : "Start my plan"}</button>
      {error && <p className="mt-2 text-[14px] text-bad" role="alert">That didn’t save. Try again.</p>}
    </>
  );
}

export function ApplicationPlanView({ initial, stored, today, requirements, noAi, advert }: {
  initial: ApplicationPlan; stored: string[]; today: string; requirements: ProgrammeRequirement[]; noAi: boolean; advert?: string;
}) {
  const router = useRouter();
  const [plan, setPlan] = useState(initial);
  const [error, setError] = useState("");
  const isDone = (code: string) => stored.includes(code) || plan.ticked.includes(code);
  const remaining = requirements.filter((r) => !isDone(r.code)).map((r) => r.label);
  const steps = buildPlan({ today, closesOn: plan.closesOn, interviewOn: plan.interviewOn, submitted: plan.submitted, remaining });
  const date = plan.submitted ? plan.interviewOn : plan.closesOn;

  async function update(changes: Partial<ApplicationPlan>) {
    const before = plan;
    setPlan({ ...plan, ...changes });
    setError("");
    const res = await save({ programmeSlug: plan.programmeSlug, ...changes }).catch(() => null);
    if (!res?.ok) {
      setPlan(before);
      setError("That didn’t save. Check your connection and try again.");
    }
  }

  return (
    <div className="grid gap-9 md:grid-cols-[1fr_320px]">
      <div className="space-y-9">
        {error && <p className="note note-bad" role="alert">{error}</p>}

        <section>
          <div className="flex items-baseline justify-between"><h2 className="text-[20px] font-bold">Documents</h2><span className="text-[15px] text-muted">{requirements.length - remaining.length} of {requirements.length} ready</span></div>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {requirements.map((r) => (
              <li key={r.code}>
                <label className="flex min-h-12 cursor-pointer items-center gap-3 py-2.5">
                  <input type="checkbox" className="h-5 w-5 shrink-0 accent-brand" checked={isDone(r.code)} disabled={stored.includes(r.code)}
                    onChange={(e) => update({ ticked: e.target.checked ? [...plan.ticked, r.code] : plan.ticked.filter((c) => c !== r.code) })} />
                  <span className={isDone(r.code) ? "text-muted" : "font-medium"}>{r.label}
                    {r.constraintNote && <span className="block text-[14px] font-normal text-muted">{r.constraintNote}</span>}
                    {stored.includes(r.code) && <span className="block text-[14px]">Saved in your documents</span>}
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <Link href={`/studio?programme=${plan.programmeSlug}`} className="link mt-3 inline-flex min-h-11 items-center">{noAi ? "Write it here, with a word count and no AI" : "Upload files or write a draft"}</Link>
        </section>

        <section>
          <h2 className="text-[20px] font-bold">Your plan</h2>
          <ol className="mt-3 space-y-3">
            {steps.map((s, i) => (
              <li key={i} className="grid gap-x-4 sm:grid-cols-[130px_1fr]"><span className="text-[15px] font-bold">{s.when}</span><span className="text-[16px]">{s.task}</span></li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className="text-[20px] font-bold">Practice for it</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/train/speaking" className="btn btn-quiet">Answer aloud</Link>
            <Link href="/train/aptitude" className="btn btn-quiet">Timed test</Link>
            <Link href={`/train/interviews?mode=screening&programme=${plan.programmeSlug}`} className="btn btn-quiet">Mock interview</Link>
          </div>
        </section>

        <section className="grid gap-7 sm:grid-cols-2">
          <div><h2 className="font-bold">Questions to ask them</h2><ul className="mt-2 list-disc space-y-1.5 pl-5 text-[15px]">{QUESTIONS_TO_ASK.map((q) => <li key={q}>{q}</li>)}</ul></div>
          <div><h2 className="font-bold">On the day</h2><ul className="mt-2 list-disc space-y-1.5 pl-5 text-[15px]">{ON_THE_DAY.map((q) => <li key={q}>{q}</li>)}</ul></div>
        </section>
      </div>

      <aside className="order-first md:order-none">
        <div className="panel space-y-5 p-5">
          {date ? <p className="text-[24px] font-bold">{date < today && plan.submitted ? "Interview done" : countdown(today, date)}</p> : <p className="text-[18px] font-bold">{plan.submitted ? "Submitted" : "Add the closing date"}</p>}
          <div><label className="label" htmlFor="closes">Closing date</label><input id="closes" type="date" className="field" value={plan.closesOn ?? ""} onChange={(e) => update({ closesOn: e.target.value || null })} /></div>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
            <input type="checkbox" className="h-5 w-5 accent-brand" checked={plan.submitted} onChange={(e) => update({ submitted: e.target.checked })} /> I’ve submitted it
          </label>
          {plan.submitted && <div><label className="label" htmlFor="interview">Interview date</label><input id="interview" type="date" className="field" value={plan.interviewOn ?? ""} onChange={(e) => update({ interviewOn: e.target.value || null })} /></div>}
          {advert && <a href={advert} target="_blank" rel="noreferrer" className="link flex min-h-11 items-center">Open the employer’s page</a>}
          <button type="button" className="min-h-11 text-[14px] text-muted underline underline-offset-2" onClick={async () => {
            if (!confirm("Remove this plan? Your documents and drafts stay.")) return;
            const res = await save({ programmeSlug: plan.programmeSlug, remove: true }).catch(() => null);
            if (res?.ok) { router.push("/applications"); router.refresh(); } else setError("That didn’t save. Try again.");
          }}>Remove from my applications</button>
        </div>
      </aside>
    </div>
  );
}
