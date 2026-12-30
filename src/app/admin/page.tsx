import React from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { AdminPortalClient } from "@/components/admin-portal-client";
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
          Owner Admin Portal · Phase 7 Live
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-[-0.03em] text-[#0F172A]">
          Platform Control Centre
        </h1>
        <p className="mt-2 max-w-2xl text-[14px] text-[#475569]">
          Private single-owner portal for managing Zambian organisations, programmes,
          AI-writing policies, discipline tracks, and integrity audit logs.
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
          <p className="mx-auto mt-2 max-w-lg text-[13px] text-[#64748B]">
            Sign up in the live app, then run this SQL once in Supabase SQL Editor to
            grant your email owner admin access:
          </p>
          <pre className="mx-auto mt-4 max-w-lg overflow-x-auto rounded-xl bg-[#0F172A] p-4 text-left font-mono text-[11px] text-[#FAF9F6]">
{`update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'you@example.com' limit 1);`}
          </pre>
          <div className="mt-6 grid gap-3 sm:grid-cols-3 text-left">
            <div className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-4">
              <p className="font-mono text-2xl font-semibold text-[#0F172A]">
                {programmes.length}
              </p>
              <p className="text-[12px] text-[#64748B]">Live DB programmes</p>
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
        <AdminPortalClient />
      )}
    </AppShell>
  );
}
