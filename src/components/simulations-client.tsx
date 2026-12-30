"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import type { SimulationView } from "@/lib/data/store";

type Named = { slug: string; name: string };

export function SimulationsClient({ initialRuns, programmes, tracks, preferred }: { initialRuns: SimulationView[]; programmes: Named[]; tracks: Named[]; preferred: string }) {
  const [runs, setRuns] = useState(initialRuns);
  const [choice, setChoice] = useState(preferred);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function start() {
    setBusy(true);
    setError("");
    const isTrack = choice.startsWith("track:");
    const res = await fetch("/api/simulations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: isTrack ? "discipline_journey" : "company_programme", slug: choice.replace("track:", "") }),
    }).catch(() => null);
    const data = await res?.json().catch(() => null);
    if (res?.ok && data?.simulation) setRuns((r) => [data.simulation, ...r]);
    else setError(data?.error ?? "Could not start. Check your connection.");
    setBusy(false);
  }

  async function remove(id: string) {
    if (!confirm("Remove this run? Your test results stay.")) return;
    const res = await fetch(`/api/simulations?id=${encodeURIComponent(id)}`, { method: "DELETE" }).catch(() => null);
    if (res?.ok) setRuns((r) => r.filter((x) => x.id !== id));
    else setError("Could not remove it. Try again.");
  }

  return (
    <div className="space-y-8">
      <div className="panel flex flex-col gap-3 p-5 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <label className="label" htmlFor="run">Practice for</label>
          <select id="run" className="field" value={choice} onChange={(e) => setChoice(e.target.value)}>
            <optgroup label="An employer">{programmes.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}</optgroup>
            <optgroup label="Any job in your field">{tracks.map((t) => <option key={t.slug} value={`track:${t.slug}`}>{t.name}</option>)}</optgroup>
          </select>
        </div>
        <button type="button" className="btn btn-main" disabled={busy} onClick={start}>{busy ? "Starting…" : "Start a run"}</button>
      </div>
      {error && <p className="note note-bad" role="alert">{error}</p>}

      {runs.map((run) => {
        const passed = run.stages.filter((s) => s.status === "passed").length;
        const next = run.stages.find((s) => s.status !== "passed");
        return (
          <section key={run.id} className="panel p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-[19px] font-bold">{run.title}</h2>
              <span className="text-[15px] text-muted">{passed} of {run.stages.length} passed</span>
            </div>
            <ol className="mt-4 space-y-1">
              {run.stages.map((s) => (
                <li key={s.order} className={`flex items-center gap-3 rounded-lg px-2 py-1 ${s === next ? "bg-soft" : ""}`}>
                  <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[13px] font-bold ${s.status === "passed" ? "bg-brand text-white" : "border border-line bg-white"}`}>{s.status === "passed" ? <Check className="h-4 w-4" aria-label="Passed" /> : s.order}</span>
                  <span className="min-w-0 flex-1 py-1.5">{s.title}{s.score !== null && s.status !== "todo" && <span className={`ml-2 text-[14px] font-semibold ${s.status === "retry" ? "text-warn" : "text-brand"}`}>{s.score}%{s.status === "retry" && ", try again"}</span>}</span>
                  {s.status !== "passed" && !(s.title === "Review") && <Link href={s.href} className="link flex min-h-11 shrink-0 items-center" aria-label={`${s.status === "retry" ? "Try again" : "Start"}: ${s.title}`}>{s.status === "retry" ? "Try again" : "Start"}</Link>}
                </li>
              ))}
            </ol>
            {!next && <p className="note note-good mt-4 font-semibold">You passed every step. Now do it once more, a week from today.</p>}
            <button type="button" className="mt-3 min-h-11 text-[14px] text-muted underline underline-offset-2" onClick={() => remove(run.id)}>Remove</button>
          </section>
        );
      })}
    </div>
  );
}
