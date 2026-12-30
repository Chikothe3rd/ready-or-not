"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatDate } from "@/lib/plan";

interface Option { slug: string; name: string; title: string; fields: string[]; closesOn: string | null }

export function StartForm({ tracks, programmes, initialField }: { tracks: Array<{ slug: string; name: string }>; programmes: Option[]; initialField?: string }) {
  const router = useRouter();
  const [field, setField] = useState(initialField ?? "");
  const [job, setJob] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const jobs = programmes.filter((p) => p.fields.includes(field)).sort((a, b) => (a.closesOn ?? "9").localeCompare(b.closesOn ?? "9"));

  async function finish() {
    setBusy(true);
    setError("");
    const send = (url: string, method: string, body: object) =>
      fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    try {
      const saved = await send("/api/profile", "PATCH", { primaryDisciplineSlug: field });
      const planned = job ? await send("/api/applications/plan", "POST", { programmeSlug: job }) : saved;
      if (!saved.ok || !planned.ok) throw new Error();
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("That didn’t save. Check your connection and try again.");
      setBusy(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-9">
      <fieldset>
        <legend className="mb-3 text-[19px] font-bold">1. What did you study?</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {tracks.map((t) => (
            <button key={t.slug} type="button" className="choice" aria-pressed={field === t.slug} onClick={() => { setField(t.slug); setJob(""); }}>{t.name}</button>
          ))}
        </div>
      </fieldset>

      {field && (
        <fieldset>
          <legend className="mb-3 text-[19px] font-bold">2. Which job are you aiming for?</legend>
          <div className="grid gap-2">
            {jobs.map((p) => (
              <button key={p.slug} type="button" className="choice" aria-pressed={job === p.slug} onClick={() => setJob(p.slug)}>
                <span className="block font-semibold">{p.name}</span>
                <span className="text-[14px] text-muted">{p.title}{p.closesOn && `, closes ${formatDate(p.closesOn)}`}</span>
              </button>
            ))}
            <button type="button" className="choice" aria-pressed={job === ""} onClick={() => setJob("")}>I’m not sure yet</button>
          </div>
        </fieldset>
      )}

      {error && <p className="note note-bad" role="alert">{error}</p>}
      {field && <button type="button" className="btn btn-main w-full sm:w-auto" disabled={busy} onClick={finish}>{busy ? "Saving…" : "Show me my plan"}</button>}
    </div>
  );
}
