"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FileText, Trash2 } from "lucide-react";
import type { Programme } from "@/lib/types";
import type { StoredDocSummary } from "@/lib/data/store";
import { deviceStore } from "@/lib/practice/client";
import { wordCount } from "@/lib/scoring";

const DOC_TYPES: Record<string, string> = {
  cv: "CV",
  cover_letter: "Cover letter",
  transcript: "Transcripts",
  degree_certificate: "Degree certificate or proof you finished",
  grade_12_certificate: "Grade 12 certificate",
  nrc_national_id: "NRC",
  other: "Something else",
};
const DRAFTS = { personal_statement: "Personal statement", cover_letter: "Cover letter", essay: "Essay" } as const;
type DraftType = keyof typeof DRAFTS;

export function StudioClient({ programmes, initialDocuments, initialProgrammeSlug, disciplineSlug, signedIn }: {
  programmes: Programme[]; initialDocuments: StoredDocSummary[]; initialProgrammeSlug: string; disciplineSlug: string; signedIn: boolean;
}) {
  const [documents, setDocuments] = useState(initialDocuments);
  const [docType, setDocType] = useState("cv");
  const [pasting, setPasting] = useState(false);
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null);
  const [uploading, setUploading] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  const [slug, setSlug] = useState(initialProgrammeSlug);
  const programme = programmes.find((p) => p.slug === slug)!;
  const hasStatement = programme.requirements.some((r) => r.code === "personal_statement");
  const [draftType, setDraftType] = useState<DraftType>(hasStatement ? "personal_statement" : "cover_letter");
  const [content, setContent] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState<{ text: string; bad?: boolean } | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; tips: string[] } | null>(null);
  const [busy, setBusy] = useState(false);

  const noAi = programme.aiWritingPolicy === "strictly_prohibited";
  const words = wordCount(content);
  const limit = draftType === "personal_statement" && noAi ? 1000 : draftType === "essay" ? 600 : 400;
  const key = `draft_${slug}_${draftType}`;

  useEffect(() => {
    let current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads the draft for the chosen job
    setLoaded(false);
    setSaved(null);
    setFeedback(null);
    const local = deviceStore.get(key);
    const show = (text: string) => { if (current) { setContent(text); setLoaded(true); } };
    if (local || !signedIn) show(local);
    else fetch(`/api/applications/workspace?programme=${slug}`).then((r) => r.json()).then((d) => show(d.drafts?.[draftType] ?? "")).catch(() => show(""));
    return () => { current = false; };
  }, [key, slug, draftType, signedIn]);

  async function upload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setUploading(true);
    setMessage(null);
    const res = await fetch("/api/applications/documents", { method: "POST", body: data }).catch(() => null);
    const body = await res?.json().catch(() => null);
    setUploading(false);
    if (!res?.ok || !body) return setMessage({ bad: true, text: body?.error ?? "The upload failed. Files must be under 4 MB." });
    const doc: StoredDocSummary = body.document;
    if (doc.textSummary) deviceStore.set(`doc_${doc.id}`, doc.textSummary);
    setDocuments((d) => [doc, ...d]);
    form.current?.reset();
    setPasting(false);
    const readable = doc.documentType === "cv" ? (doc.textSummary ? " Mock interviews can now ask about it." : " We couldn’t read any words in it, so paste your CV text too if you want interview questions about it.") : "";
    setMessage({ text: (body.mode === "guest" ? "Noted. The file itself isn’t stored until you create an account." : "Saved. Only you can open it.") + readable });
  }

  async function remove(doc: StoredDocSummary) {
    if (!confirm(`Delete “${doc.title}”? This can’t be undone.`)) return;
    const res = await fetch(`/api/applications/documents?id=${encodeURIComponent(doc.id)}`, { method: "DELETE" }).catch(() => null);
    if (!res?.ok) return setMessage({ bad: true, text: "It wasn’t deleted. Try again." });
    deviceStore.set(`doc_${doc.id}`, "");
    setDocuments((d) => d.filter((x) => x.id !== doc.id));
  }

  async function save() {
    setBusy(true);
    const onDevice = deviceStore.set(key, content);
    if (signedIn) {
      const res = await fetch("/api/applications/workspace", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ programmeSlug: slug, draftType, contentText: content }) }).catch(() => null);
      const body = await res?.json().catch(() => null);
      setSaved(res?.ok ? { text: `Saved to your account as version ${body.version}.` } : { bad: true, text: body?.error ?? "Not saved to your account. Check your connection." });
    } else setSaved(onDevice ? { text: "Saved on this device." } : { bad: true, text: "This browser won’t save it. Copy your text somewhere safe." });
    setBusy(false);
  }

  async function check() {
    setBusy(true);
    setFeedback(null);
    const res = await fetch("/api/applications/assist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ programmeSlug: slug, disciplineSlug, mode: "feedback", content }) }).catch(() => null);
    const body = await res?.json().catch(() => null);
    setBusy(false);
    setFeedback(res?.ok ? { text: body.feedback, tips: body.suggestions ?? [] } : { text: body?.message ?? body?.error ?? "The check didn’t work. Try again.", tips: [] });
  }

  return (
    <div className="grid gap-10 md:grid-cols-[1fr_1.35fr]">
      <section>
        <h2 className="text-[20px] font-bold">Documents</h2>
        {documents.length > 0 && (
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {documents.map((d) => (
              <li key={d.id} className="flex items-center gap-3 py-2.5">
                <FileText className="h-5 w-5 shrink-0 text-brand" aria-hidden />
                <span className="min-w-0 flex-1"><strong className="block text-[15px]">{DOC_TYPES[d.documentType] ?? "Document"}</strong><span className="block truncate text-[14px] text-muted">{d.title}</span></span>
                <button type="button" onClick={() => remove(d)} className="grid h-11 w-11 place-items-center rounded-lg text-muted hover:bg-soft hover:text-bad" aria-label={`Delete ${d.title}`}><Trash2 className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
        )}
        <form ref={form} onSubmit={upload} className="panel mt-4 space-y-4 p-5">
          <div><label className="label" htmlFor="type">Add a document</label>
            <select id="type" name="documentType" className="field" value={docType} onChange={(e) => { setDocType(e.target.value); setPasting(false); }}>{Object.entries(DOC_TYPES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
          {pasting ? (
            <div><label className="label" htmlFor="paste">Paste the text</label><textarea id="paste" name="textSummary" required className="field" rows={6} maxLength={8000} /></div>
          ) : (
            <div><label className="label" htmlFor="file">File</label><input id="file" name="file" type="file" required accept=".pdf,.docx,.txt,.png,.jpg,.jpeg" className="block w-full text-[14px] file:mr-3 file:min-h-11 file:rounded-lg file:border file:border-solid file:border-line file:bg-soft file:px-4 file:font-semibold" />
              <p className="mt-1.5 text-[13px] text-muted">PDF, Word, text or a photo, up to 4 MB</p></div>
          )}
          {docType === "cv" && <button type="button" className="link min-h-11 text-[14px]" onClick={() => setPasting(!pasting)}>{pasting ? "Choose a file instead" : "Paste text instead"}</button>}
          <button type="submit" className="btn btn-main w-full" disabled={uploading}>{uploading ? "Saving…" : "Save document"}</button>
          {!signedIn && <p className="text-[14px] text-muted">Files are stored only with an account. <Link href="/signup" className="link">Create one</Link></p>}
        </form>
        {message && <p className={`note mt-3 ${message.bad ? "note-bad" : "note-good"}`} role="status">{message.text}</p>}
      </section>

      <section>
        <h2 className="text-[20px] font-bold">Write a draft</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div><label className="label" htmlFor="job">For</label><select id="job" className="field" value={slug} onChange={(e) => {
            const next = programmes.find((p) => p.slug === e.target.value)!;
            setSlug(next.slug);
            setDraftType(next.requirements.some((r) => r.code === "personal_statement") ? "personal_statement" : "cover_letter");
          }}>{programmes.map((p) => <option key={p.slug} value={p.slug}>{p.organisation.name}</option>)}</select></div>
          <div><label className="label" htmlFor="draft">What</label><select id="draft" className="field" value={draftType} onChange={(e) => setDraftType(e.target.value as DraftType)}>{Object.entries(DRAFTS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
        </div>
        <p className={`note mt-4 ${noAi ? "note-bad" : ""}`}>{programme.aiPolicyNotes}</p>
        <div className="mt-4">
          <div className="flex items-baseline justify-between"><label className="label" htmlFor="content">Your draft</label><span className={`text-[14px] tabular-nums ${words > limit ? "font-bold text-bad" : "text-muted"}`}>{words} of {limit} words</span></div>
          <textarea id="content" className="field leading-relaxed" rows={16} maxLength={12000} disabled={!loaded} value={content} onChange={(e) => { setContent(e.target.value); setSaved(null); deviceStore.set(key, e.target.value); }} />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-main" disabled={busy || !loaded || !words} onClick={save}>Save draft</button>
          {!noAi && <button type="button" className="btn btn-quiet" disabled={busy || words < 20} onClick={check}>Check my draft</button>}
          {saved && <span role="status" className={`text-[15px] font-semibold ${saved.bad ? "text-bad" : "text-brand"}`}>{saved.text}</span>}
        </div>
        {!noAi && <p className="mt-2 text-[14px] text-muted">The check comments on your draft. It never writes for you.{signedIn ? " It may use AI." : ""}</p>}
        {feedback && <div className="note mt-4" role="status"><p className="whitespace-pre-wrap">{feedback.text}</p>{feedback.tips.length > 0 && <ul className="mt-2 list-disc space-y-1 pl-5">{feedback.tips.map((t) => <li key={t}>{t}</li>)}</ul>}</div>}
      </section>
    </div>
  );
}
