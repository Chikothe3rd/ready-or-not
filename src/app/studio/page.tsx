import React from "react";
import Link from "next/link";
import { ArrowRight, FileText, Lock, ShieldCheck, Upload } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { getCurrentCandidateProfile } from "@/lib/data/repository";

export default async function StudioPage() {
  const profile = await getCurrentCandidateProfile();

  return (
    <AppShell profile={profile}>
      <div className="mb-8">
        <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#B45309]">
          Application Studio · Phase 2
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-[-0.03em] text-[#0F172A]">
          CV Vault, Cover Letters & AI-Policy Gate
        </h1>
        <p className="mt-2 max-w-2xl text-[14px] text-[#475569]">
          Attach your CV, cover letter, academic transcripts, Grade 12 certificate, and
          NRC in a private encrypted vault — ready to ground AI Virtual Interviews and
          enforce employer-specific AI rules.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <div className="card-minimal p-6">
          <Upload className="h-5 w-5 text-[#0F172A]" />
          <h2 className="mt-3 text-[16px] font-semibold">Private Document Vault</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[#64748B]">
            Folder-isolated Supabase Storage bucket (
            <code className="rounded bg-[#FAF9F6] px-1 py-0.5 font-mono text-[11px] text-[#0F172A]">
              candidate-documents
            </code>
            ) is already defined in Migration 001 with strict per-user RLS policies.
          </p>
        </div>
        <div className="card-minimal p-6">
          <Lock className="h-5 w-5 text-[#B91C1C]" />
          <h2 className="mt-3 text-[16px] font-semibold">Strict AI-Rule Lockout</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[#64748B]">
            KoBold-type programmes hard-disable AI drafting via HTTP 403 and log
            originality attestations before unlocking Oral Statement Defence.
          </p>
        </div>
        <div className="card-minimal p-6">
          <FileText className="h-5 w-5 text-[#15803D]" />
          <h2 className="mt-3 text-[16px] font-semibold">CV-Grounded Interviews</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[#64748B]">
            Each interview session stores references to your attached CV and cover
            letter so Phase 5 AI interviewers grade you on your real background.
          </p>
        </div>
      </div>

      <div className="mt-8 flex items-center gap-3 rounded-2xl border border-[#E7E5E4] bg-white p-5">
        <ShieldCheck className="h-5 w-5 shrink-0 text-[#15803D]" />
        <p className="flex-1 text-[13px] text-[#475569]">
          Connect your dedicated Supabase project (see{" "}
          <code className="rounded bg-[#FAF9F6] px-1 py-0.5 font-mono text-[11px] text-[#0F172A]">
            supabase/README.md
          </code>
          ) and proceed to Phase 2 to activate live file uploads and draft editing.
        </p>
        <Link
          href="/opportunities/kobold-metals-2027-internship"
          className="inline-flex shrink-0 items-center gap-1 text-[13px] font-medium text-[#C26D2D]"
        >
          Inspect KoBold policy
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </AppShell>
  );
}
