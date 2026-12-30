"use client";

import { useEffect, useState } from "react";

interface AdminProgramme { id: string; title: string; ai_writing_policy: string; status: string; organisations: { name: string } | null }
interface AuditEvent { id: string; event_type: string; entity_type: string; created_at: string }

const STATUS = { open: "Open", upcoming: "Coming soon", closed: "Closed", evergreen: "Not confirmed" };
const POLICY = { feedback_only: "Comments only", strictly_prohibited: "No AI", allowed: "AI allowed" };

export function AdminPortalClient() {
  const [programmes, setProgrammes] = useState<AdminProgramme[] | null>(null);
  const [audits, setAudits] = useState<AuditEvent[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/admin")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then((d) => { setProgrammes(d.programmes); setAudits(d.auditEvents); })
      .catch(() => setMessage("The list didn’t load. Reload the page."));
  }, []);

  async function update(p: AdminProgramme, change: { status?: string; aiWritingPolicy?: string }) {
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_programme_policy", id: p.id, ...change }),
    }).catch(() => null);
    if (!res?.ok) return setMessage("That change wasn’t saved. Try again.");
    setProgrammes((all) => all!.map((x) => (x.id === p.id ? { ...x, status: change.status ?? x.status, ai_writing_policy: change.aiWritingPolicy ?? x.ai_writing_policy } : x)));
    setMessage(`${p.organisations?.name ?? p.title} updated.`);
  }

  return (
    <div className="space-y-9">
      {message && <p className="note" role="status">{message}</p>}
      <ul className="divide-y divide-line border-y border-line">
        {(programmes ?? []).map((p) => (
          <li key={p.id} className="grid gap-3 py-4 sm:grid-cols-[1fr_170px_170px] sm:items-center">
            <span><strong className="block">{p.organisations?.name}</strong><span className="text-[15px] text-muted">{p.title}</span></span>
            <select className="field" aria-label={`Status of ${p.organisations?.name}`} value={p.status} onChange={(e) => update(p, { status: e.target.value })}>{Object.entries(STATUS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
            <select className="field" aria-label={`AI rule for ${p.organisations?.name}`} value={p.ai_writing_policy} onChange={(e) => update(p, { aiWritingPolicy: e.target.value })}>{Object.entries(POLICY).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          </li>
        ))}
      </ul>
      <section>
        <h2 className="text-[20px] font-bold">Recent changes</h2>
        {audits.length ? (
          <ul className="mt-2 space-y-1 text-[15px]">{audits.map((a) => <li key={a.id}>{new Date(a.created_at).toLocaleString("en-GB")}: {a.event_type.replaceAll("_", " ")}</li>)}</ul>
        ) : <p className="mt-2 text-muted">Nothing yet.</p>}
      </section>
    </div>
  );
}
