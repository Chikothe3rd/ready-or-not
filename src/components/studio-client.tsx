"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Lock,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import type { Programme } from "@/lib/types";
import type { StoredDocSummary } from "@/lib/data/store";

const DOC_TYPES = [
  { value: "cv", label: "CV / Resume" },
  { value: "cover_letter", label: "Cover Letter" },
  { value: "transcript", label: "Academic Transcripts" },
  { value: "degree_certificate", label: "Degree Certificate / Completion Letter" },
  { value: "grade_12_certificate", label: "Grade 12 Certificate" },
  { value: "nrc_national_id", label: "National Registration Card (NRC)" },
  { value: "other", label: "Other Supporting Document" },
];

export function StudioClient({
  programmes,
  initialDocuments,
  initialProgrammeSlug,
  disciplineSlug,
}: {
  programmes: Programme[];
  initialDocuments: StoredDocSummary[];
  initialProgrammeSlug?: string;
  disciplineSlug: string;
}) {
  const [tab, setTab] = useState<"vault" | "editor">(
    initialProgrammeSlug ? "editor" : "vault"
  );
  const [documents, setDocuments] = useState<StoredDocSummary[]>(initialDocuments);
  const [selectedSlug, setSelectedSlug] = useState(
    initialProgrammeSlug && programmes.some((p) => p.slug === initialProgrammeSlug)
      ? initialProgrammeSlug
      : "kobold-metals-2027-internship"
  );

  // Upload state
  const [docType, setDocType] = useState("cv");
  const [docTitle, setDocTitle] = useState("");
  const [docText, setDocText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [vaultMsg, setVaultMsg] = useState<string | null>(null);

  // Draft Editor state
  const [draftType, setDraftType] = useState<"personal_statement" | "cover_letter" | "essay">(
    "personal_statement"
  );
  const [content, setContent] = useState("");
  const [attestation, setAttestation] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const [assistMsg, setAssistMsg] = useState<{
    kind: "ok" | "blocked";
    text: string;
    suggestions?: string[];
  } | null>(null);
  const [loadingAssist, setLoadingAssist] = useState(false);

  const activeProgramme =
    programmes.find((p) => p.slug === selectedSlug) || programmes[0];

  const wordCount = useMemo(
    () => (content.trim() ? content.trim().split(/\s+/).length : 0),
    [content]
  );

  const wordLimit =
    activeProgramme.slug === "kobold-metals-2027-internship"
      ? 1000
      : activeProgramme.slug === "access-bank-zambia-eltp"
        ? 600
        : 800;

  const isLocked = activeProgramme.aiWritingPolicy === "strictly_prohibited";
  const isFeedbackOnly = activeProgramme.aiWritingPolicy === "feedback_only";

  const attachedTypes = new Set(documents.map((d) => d.documentType));
  const mandatoryReqs = activeProgramme.requirements.filter((r) => r.mandatory);
  const matchedReqs = mandatoryReqs.filter((r) => {
    if (r.code === "nrc") return attachedTypes.has("nrc_national_id");
    if (r.code === "qualifications")
      return attachedTypes.has("transcript") || attachedTypes.has("degree_certificate");
    return attachedTypes.has(r.code);
  });
  const completenessPct =
    mandatoryReqs.length > 0
      ? Math.round((matchedReqs.length / mandatoryReqs.length) * 100)
      : 0;

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    setUploading(true);
    setVaultMsg(null);
    try {
      const fd = new FormData();
      fd.set("documentType", docType);
      fd.set("title", docTitle);
      fd.set("textSummary", docText);
      if (file) fd.set("file", file);

      const res = await fetch("/api/applications/documents", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      setDocuments((prev) => [data.document, ...prev]);
      setDocTitle("");
      setDocText("");
      setFile(null);
      setVaultMsg(
        data.mode === "supabase"
          ? "Saved securely to your private Supabase Storage vault."
          : "Saved to your active browser workspace (ready for AI Interviews)."
      );
    } catch (err) {
      setVaultMsg(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/applications/documents?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    setDocuments((prev) => prev.filter((d) => d.id !== id));
  }

  async function handleSaveDraft() {
    setSaveMsg(null);
    const res = await fetch("/api/applications/workspace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        programmeSlug: activeProgramme.slug,
        draftType,
        contentText: content,
        attestationAccepted: attestation,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setSaveMsg(data.error || "Could not save draft.");
      return;
    }
    try {
      localStorage.setItem(`ron_draft_${activeProgramme.slug}`, content);
    } catch {
      // ignore storage errors
    }
    setSaveMsg(`Saved v${data.version} (${data.wordCount} words).`);
  }

  async function handleRequestAssist(mode: "feedback" | "draft") {
    setLoadingAssist(true);
    setAssistMsg(null);
    try {
      const res = await fetch("/api/applications/assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          programmeSlug: activeProgramme.slug,
          disciplineSlug,
          mode,
          content,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAssistMsg({
          kind: "blocked",
          text: data.message || data.error || "Action blocked by employer policy.",
        });
        return;
      }
      setAssistMsg({
        kind: "ok",
        text: data.feedback,
        suggestions: data.suggestions,
      });
    } finally {
      setLoadingAssist(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab("vault")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[13px] font-medium transition-colors ${
            tab === "vault"
              ? "bg-[#0F172A] text-[#FAF9F6]"
              : "border border-[#E7E5E4] bg-white text-[#475569]"
          }`}
        >
          <Upload className="h-4 w-4" />
          CV & Document Vault ({documents.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("editor")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[13px] font-medium transition-colors ${
            tab === "editor"
              ? "bg-[#0F172A] text-[#FAF9F6]"
              : "border border-[#E7E5E4] bg-white text-[#475569]"
          }`}
        >
          <FileText className="h-4 w-4" />
          Draft Editor & AI-Policy Gate
        </button>
      </div>

      {tab === "vault" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleUpload}
            className="card-minimal space-y-4 p-6 lg:col-span-5"
          >
            <h2 className="text-lg font-semibold text-[#0F172A]">
              Attach CV, Cover Letter or Certificates
            </h2>
            <p className="text-[13px] text-[#64748B]">
              Upload PDF/DOCX/TXT files (max 10 MB) or paste text summaries so the AI
              Virtual Interviewer can question and grade you on your real background.
            </p>

            <div>
              <label className="block text-[12px] font-medium text-[#334155]">
                Document Type
              </label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-[13px]"
              >
                {DOC_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#334155]">
                Title
              </label>
              <input
                type="text"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder="e.g., Chikoma CV — 2027 Graduate"
                className="mt-1 w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-[13px]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#334155]">
                Upload File <span className="font-normal text-[#94A3B8]">(optional)</span>
              </label>
              <input
                type="file"
                accept=".pdf,.docx,.txt,.png,.jpg,.jpeg"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="mt-1 block w-full text-[12px] text-[#475569] file:mr-3 file:rounded-lg file:border file:border-[#E7E5E4] file:bg-[#FAF9F6] file:px-3 file:py-1.5 file:text-[12px] file:font-medium"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#334155]">
                CV / Cover Letter Text for AI Interview Grounding{" "}
                <span className="font-normal text-[#94A3B8]">(recommended)</span>
              </label>
              <textarea
                rows={4}
                value={docText}
                onChange={(e) => setDocText(e.target.value)}
                placeholder="Paste key highlights, projects, metrics, and experience from your CV or cover letter…"
                className="mt-1 w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-[13px]"
              />
            </div>

            {vaultMsg && (
              <p className="rounded-lg bg-[#F0FDF4] px-3 py-2 text-[12px] text-[#15803D]">
                {vaultMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={uploading}
              className="btn-primary w-full rounded-xl py-2.5 text-[13px] font-medium disabled:opacity-50"
            >
              {uploading ? "Saving…" : "Save to Private Vault"}
            </button>
          </form>

          <div className="space-y-4 lg:col-span-7">
            <div className="card-minimal p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-[#0F172A]">
                  Your Stored Documents
                </h2>
                <Link
                  href="/train/interviews"
                  className="inline-flex items-center gap-1 text-[13px] font-medium text-[#C26D2D]"
                >
                  Use in AI Interview
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {documents.length === 0 ? (
                <p className="mt-6 rounded-xl border border-dashed border-[#E7E5E4] bg-[#FAF9F6] p-8 text-center text-[13px] text-[#64748B]">
                  No documents saved yet. Attach your CV and cover letter on the left to
                  unlock requirement checks and CV-grounded AI interviews.
                </p>
              ) : (
                <ul className="mt-4 space-y-2.5">
                  {documents.map((doc) => (
                    <li
                      key={doc.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-4"
                    >
                      <div className="min-w-0">
                        <span className="rounded bg-white px-2 py-0.5 font-mono text-[10px] font-medium uppercase text-[#C26D2D] border border-[#E7E5E4]">
                          {doc.documentType.replaceAll("_", " ")}
                        </span>
                        <p className="mt-1.5 truncate text-[14px] font-semibold text-[#0F172A]">
                          {doc.title}
                        </p>
                        <p className="font-mono text-[11px] text-[#64748B]">
                          {(doc.byteSize / 1024).toFixed(1)} KB ·{" "}
                          {doc.textSummary ? "Text ready for AI interview" : "Binary stored"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDelete(doc.id)}
                        className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-white hover:text-[#B91C1C]"
                        aria-label={`Delete ${doc.title}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="card-minimal p-6">
              <div className="flex items-center justify-between">
                <p className="text-[13px] font-semibold text-[#0F172A]">
                  Requirement Completeness: {activeProgramme.organisation.name}
                </p>
                <span className="font-mono text-[12px] font-semibold text-[#15803D]">
                  {completenessPct}%
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E7E5E4]">
                <div
                  className="h-full rounded-full bg-[#15803D] transition-all"
                  style={{ width: `${completenessPct}%` }}
                />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {mandatoryReqs.map((r) => {
                  const has = matchedReqs.some((m) => m.code === r.code);
                  return (
                    <span
                      key={r.code}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                        has
                          ? "bg-[#F0FDF4] text-[#15803D]"
                          : "bg-[#FAF9F6] text-[#64748B] border border-[#E7E5E4]"
                      }`}
                    >
                      {has && <CheckCircle2 className="h-3 w-3" />}
                      {r.label}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="card-minimal space-y-5 p-6 lg:col-span-8">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[10px] font-medium uppercase tracking-wider text-[#64748B]">
                  Target Employer Programme
                </label>
                <select
                  value={selectedSlug}
                  onChange={(e) => {
                    setSelectedSlug(e.target.value);
                    setAssistMsg(null);
                  }}
                  className="mt-1 w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-[13px] font-medium"
                >
                  {programmes.map((p) => (
                    <option key={p.slug} value={p.slug}>
                      {p.organisation.name} — {p.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-mono text-[10px] font-medium uppercase tracking-wider text-[#64748B]">
                  Document Type
                </label>
                <select
                  value={draftType}
                  onChange={(e) =>
                    setDraftType(
                      e.target.value as "personal_statement" | "cover_letter" | "essay"
                    )
                  }
                  className="mt-1 w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-[13px] font-medium"
                >
                  <option value="personal_statement">Personal Statement</option>
                  <option value="cover_letter">Cover Letter</option>
                  <option value="essay">Timed Essay</option>
                </select>
              </div>
            </div>

            {/* Dynamic AI Policy Banner */}
            <div
              className={`rounded-xl border p-4 ${
                isLocked
                  ? "border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]"
                  : isFeedbackOnly
                    ? "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]"
                    : "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]"
              }`}
            >
              <div className="flex items-start gap-2.5">
                {isLocked ? (
                  <Lock className="mt-0.5 h-4 w-4 shrink-0" />
                ) : isFeedbackOnly ? (
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <div className="text-[13px]">
                  <p className="font-semibold">
                    {isLocked
                      ? "AI Drafting & Refining Strictly Prohibited"
                      : isFeedbackOnly
                        ? "Feedback-Only Mode (No AI Drafting)"
                        : "AI Coaching & Review Enabled"}
                  </p>
                  <p className="mt-0.5 opacity-90">{activeProgramme.aiPolicyNotes}</p>
                </div>
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-[12px]">
                <span className="font-medium text-[#334155]">Your Draft</span>
                <span
                  className={`font-mono font-medium ${
                    wordCount > wordLimit ? "text-[#B91C1C]" : "text-[#64748B]"
                  }`}
                >
                  {wordCount} / {wordLimit} words
                </span>
              </div>
              <textarea
                rows={12}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your own authentic motivation, problem-solving example, project decisions, and impact…"
                className="w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-4 text-[14px] leading-relaxed outline-none focus:border-[#0F172A] focus:bg-white"
              />
            </div>

            {isLocked && (
              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-3.5 text-[12px] text-[#334155]">
                <input
                  type="checkbox"
                  checked={attestation}
                  onChange={(e) => setAttestation(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#0F172A]"
                />
                <span>
                  <strong>Originality Attestation:</strong> I confirm this statement is
                  entirely my own work, authored without generative AI formulating,
                  drafting, or refining the content.
                </span>
              </label>
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleSaveDraft}
                className="btn-primary rounded-xl px-4 py-2 text-[13px] font-medium"
              >
                Save Draft Version
              </button>

              {!isLocked && (
                <button
                  type="button"
                  disabled={loadingAssist}
                  onClick={() => handleRequestAssist("feedback")}
                  className="rounded-xl border border-[#E7E5E4] bg-white px-4 py-2 text-[13px] font-medium text-[#0F172A] hover:border-[#0F172A]/40"
                >
                  Get Structural Feedback
                </button>
              )}

              <button
                type="button"
                disabled={loadingAssist}
                onClick={() => handleRequestAssist("draft")}
                className={`rounded-xl px-4 py-2 text-[13px] font-medium ${
                  isLocked || isFeedbackOnly
                    ? "border border-dashed border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]"
                    : "btn-copper"
                }`}
              >
                {isLocked ? "Test Policy Lock (Blocked)" : "AI Coaching Suggestions"}
              </button>
            </div>

            {saveMsg && (
              <p className="text-[12px] font-medium text-[#15803D]">{saveMsg}</p>
            )}

            {assistMsg && (
              <div
                className={`rounded-xl border p-4 text-[13px] ${
                  assistMsg.kind === "blocked"
                    ? "border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]"
                    : "border-[#BBF7D0] bg-[#F0FDF4] text-[#14532D]"
                }`}
              >
                <p className="font-medium">{assistMsg.text}</p>
                {assistMsg.suggestions && (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-[12px]">
                    {assistMsg.suggestions.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <aside className="space-y-4 lg:col-span-4">
            <div className="card-minimal p-5">
              <h3 className="text-[14px] font-semibold text-[#0F172A]">
                Self-Review Rubric Checklist
              </h3>
              <ul className="mt-3 space-y-2 text-[13px] text-[#475569]">
                {[
                  "Clear motivation specific to this employer",
                  "One concrete problem you solved end-to-end",
                  "Technical or quantitative evidence (metrics)",
                  "Curiosity, initiative, or failure lesson",
                  "Every claim ready to defend orally",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15803D]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card-minimal p-5">
              <h3 className="text-[14px] font-semibold text-[#0F172A]">
                Ready to Defend It?
              </h3>
              <p className="mt-1.5 text-[13px] text-[#64748B]">
                Launch an adversarial AI interview that reads your statement, CV, and
                cover letter and challenges every key claim.
              </p>
              <Link
                href={`/train/interviews?mode=${isLocked ? "statement_defence" : "panel"}&programme=${activeProgramme.slug}`}
                className="btn-copper mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-[13px] font-medium"
              >
                {isLocked ? "Start Statement Defence" : "Start AI Interview"}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
