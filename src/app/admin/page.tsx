import React from "react";
import Link from "next/link";
import { Lock, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import {
  getCurrentCandidateProfile,
  getDisciplineTracks,
  getProgrammes,
} from "@/lib/data/repository";
import { TOTAL_LEARNING_LESSONS_COUNT } from "@/lib/data/seed-data";

export default async function AdminPage() {
  const [profile, programmes, tracks] = await Promise.all([
    getCurrentCandidateProfile(),
    getProgrammes(),
    getDisciplineTracks(),
  ]);

  const isAdmin = profile?.role === "admin";

  return (
    <AppShell profile={profile}>
      <div className="mb-8">
        <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#0F172A]">
          Owner Admin Portal · Phase 7
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-[-0.03em] text-[#0F172A]">
          Platform Control Centre
        </h1>
        <p className="mt-2 max-w-2xl text-[14px] text-[#475569]">
          Private single-owner portal for managing Zambian organisations, programmes,
          AI-writing policies, discipline tracks, visual lessons, and assessment banks.
        </p>
      </div>

      {!isAdmin ? (
        <div className="card-minimal p-8 text-center">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FEF2F2] text-[#B91C1C]">
            <Lock className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-[#0F172A]">
            Owner Access Required
          </h2>
          <p className="mx-auto mt-2 max-w-md text-[13px] text-[#64748B]">
            This portal is restricted strictly to the platform owner account (
            <code className="rounded bg-[#FAF9F6] px-1 py-0.5 font-mono text-[11px] text-[#0F172A]">
              role = &apos;admin&apos;
            </code>{" "}
            in Supabase Postgres). Promote your email after connecting Supabase as shown
            in{" "}
            <code className="rounded bg-[#FAF9F6] px-1 py-0.5 font-mono text-[11px] text-[#0F172A]">
              supabase/README.md
            </code>
            .
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3 text-left">
            <div className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-4">
              <p className="font-mono text-2xl font-semibold text-[#0F172A]">
                {programmes.length}
              </p>
              <p className="text-[12px] text-[#64748B]">Seeded programmes</p>
            </div>
            <div className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-4">
              <p className="font-mono text-2xl font-semibold text-[#0F172A]">
                {tracks.length}
              </p>
              <p className="text-[12px] text-[#64748B]">Discipline tracks</p>
            </div>
            <div className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-4">
              <p className="font-mono text-2xl font-semibold text-[#0F172A]">
                {TOTAL_LEARNING_LESSONS_COUNT}
              </p>
              <p className="text-[12px] text-[#64748B]">Visual lessons</p>
            </div>
          </div>
          <Link
            href="/dashboard"
            className="btn-primary mt-6 inline-flex rounded-xl px-4 py-2 text-[13px] font-medium"
          >
            Back to Candidate Dashboard
          </Link>
        </div>
      ) : (
        <div className="card-minimal p-6">
          <div className="flex items-center gap-2 text-[#15803D]">
            <ShieldCheck className="h-5 w-5" />
            <span className="text-[14px] font-semibold">Owner Admin Authenticated</span>
          </div>
          <p className="mt-2 text-[13px] text-[#475569]">
            Live CRUD management for programmes, discipline tracks, item banks, and
            audit events activates in Phase 7.
          </p>
        </div>
      )}
    </AppShell>
  );
}
