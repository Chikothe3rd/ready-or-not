import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
  Info,
  Lock,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import {
  getCurrentCandidateProfile,
  getDisciplineTracks,
  getProgrammeBySlug,
} from "@/lib/data/repository";

export default async function ProgrammeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [programme, tracks, profile] = await Promise.all([
    getProgrammeBySlug(slug),
    getDisciplineTracks(),
    getCurrentCandidateProfile(),
  ]);

  if (!programme) notFound();

  const maxFunnelCount = programme.funnelMetrics.stages?.[0]?.count || 1;
  const trackNameMap = new Map(tracks.map((t) => [t.slug, t.shortName]));

  return (
    <AppShell profile={profile}>
      <Link
        href="/opportunities"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#64748B] hover:text-[#0F172A]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All opportunities
      </Link>

      {/* Practice Disclaimer */}
      <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#E7E5E4] bg-white px-4 py-3 text-[12px] text-[#475569]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#64748B]" />
        <p>
          <span className="font-semibold text-[#0F172A]">Practice Simulation:</span>{" "}
          This blueprint is an independent preparation simulation based on publicly
          published recruitment information — not an official employer assessment or
          endorsement.
        </p>
      </div>

      {/* Header Card */}
      <section className="card-minimal mt-5 p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-mono text-[15px] font-semibold text-white"
              style={{ backgroundColor: programme.organisation.brandColor }}
            >
              {programme.organisation.logoInitials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#64748B]">
                  {programme.organisation.sector} · Zambia
                </span>
                {programme.isFlagship && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#0F172A] px-2.5 py-0.5 text-[10px] font-medium text-[#FAF9F6]">
                    <Sparkles className="h-2.5 w-2.5 text-[#F59E0B]" />
                    Flagship Researched Blueprint
                  </span>
                )}
              </div>
              <h1 className="mt-1 text-2xl font-semibold tracking-[-0.025em] text-[#0F172A] sm:text-3xl">
                {programme.organisation.name}
              </h1>
              <p className="text-[16px] font-medium text-[#334155]">
                {programme.title}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            <Link
              href="/studio"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-4 py-2 text-[13px] font-medium text-[#0F172A] hover:border-[#0F172A]/40"
            >
              Attach CV & Prep Docs
            </Link>
            <Link
              href="/train"
              className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-medium"
            >
              Launch Stage Training
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <p className="mt-5 max-w-3xl text-[14px] leading-relaxed text-[#475569]">
          {programme.summary}
        </p>

        {/* AI Writing Policy Banner */}
        <div
          className={`mt-6 rounded-xl border p-4 ${
            programme.aiWritingPolicy === "strictly_prohibited"
              ? "border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]"
              : programme.aiWritingPolicy === "feedback_only"
                ? "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]"
                : "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]"
          }`}
        >
          <div className="flex items-start gap-2.5">
            {programme.aiWritingPolicy === "strictly_prohibited" ? (
              <Lock className="mt-0.5 h-4 w-4 shrink-0" />
            ) : programme.aiWritingPolicy === "feedback_only" ? (
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <div>
              <p className="text-[13px] font-semibold">
                AI Writing Policy:{" "}
                {programme.aiWritingPolicy === "strictly_prohibited"
                  ? "Strictly Prohibited (AI Drafting Locked)"
                  : programme.aiWritingPolicy === "feedback_only"
                    ? "Feedback Only (Author Yourself)"
                    : "Allowed for Practice Coaching"}
              </p>
              <p className="mt-1 text-[13px] opacity-90">{programme.aiPolicyNotes}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Ordered Selection Stages */}
        <section className="space-y-6 lg:col-span-8">
          <div className="card-minimal p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#0F172A]">
                Simulated Recruitment Stages
              </h2>
              <span className="font-mono text-[12px] text-[#64748B]">
                {programme.stages.length} stages · ~{programme.estimatedMinutes} min
              </span>
            </div>

            <ol className="mt-5 space-y-3">
              {programme.stages.map((stage) => (
                <li
                  key={stage.order}
                  className="flex flex-col gap-2 rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0F172A] font-mono text-[11px] font-semibold text-white">
                      {String(stage.order).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="text-[14px] font-semibold text-[#0F172A]">
                        {stage.title}
                      </p>
                      <p className="mt-0.5 text-[13px] text-[#475569]">
                        {stage.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 pl-10 font-mono text-[11px] text-[#64748B] sm:pl-0">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {stage.durationMinutes}m
                    </span>
                    <span className="rounded bg-white px-2 py-0.5 font-medium text-[#15803D] border border-[#E7E5E4]">
                      ≥{stage.passBenchmarkPct}% bar
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Real Funnel Selectivity Benchmark (IDC 2025) */}
          {programme.funnelMetrics.stages && programme.funnelMetrics.stages.length > 0 && (
            <div className="card-minimal p-6">
              <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#15803D]">
                Published Funnel Benchmark ({programme.funnelMetrics.year})
              </p>
              <h2 className="mt-1 text-lg font-semibold text-[#0F172A]">
                How selective is this recruitment pipeline?
              </h2>
              <div className="mt-5 space-y-3">
                {programme.funnelMetrics.stages.map((step) => {
                  const pct = Math.max(
                    4,
                    Math.round((step.count / maxFunnelCount) * 100)
                  );
                  return (
                    <div key={step.label}>
                      <div className="mb-1 flex items-center justify-between text-[13px]">
                        <span className="font-medium text-[#0F172A]">{step.label}</span>
                        <span className="font-mono text-[12px] text-[#475569]">
                          {step.count}
                          {step.suffix || ""} ({Math.round((step.count / maxFunnelCount) * 100)}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E7E5E4]">
                        <div
                          className="h-full rounded-full bg-[#15803D] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Sidebar Details */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="card-minimal p-5">
            <h3 className="flex items-center gap-2 text-[14px] font-semibold text-[#0F172A]">
              <FileCheck2 className="h-4 w-4 text-[#C26D2D]" />
              Required Documents
            </h3>
            <ul className="mt-4 space-y-2.5">
              {programme.requirements.map((req) => (
                <li
                  key={req.code}
                  className="flex items-start gap-2.5 text-[13px] text-[#334155]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                  <div>
                    <p className="font-medium text-[#0F172A]">{req.label}</p>
                    {req.constraintNote && (
                      <p className="text-[11px] text-[#B91C1C]">{req.constraintNote}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="card-minimal p-5">
            <h3 className="flex items-center gap-2 text-[14px] font-semibold text-[#0F172A]">
              <BookOpen className="h-4 w-4 text-[#15803D]" />
              Matching Discipline Tracks
            </h3>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {programme.eligibleDisciplineSlugs.map((trackSlug) => (
                <Link
                  key={trackSlug}
                  href={`/learn/${trackSlug}`}
                  className="rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-2.5 py-1 text-[12px] font-medium text-[#0F172A] hover:border-[#C26D2D] hover:text-[#C26D2D]"
                >
                  {trackNameMap.get(trackSlug) || trackSlug}
                </Link>
              ))}
            </div>
          </div>

          <div className="card-minimal p-5">
            <h3 className="text-[14px] font-semibold text-[#0F172A]">
              Verified Sources
            </h3>
            <ul className="mt-3 space-y-2.5">
              {programme.sources.map((src) => (
                <li key={src.url}>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-start gap-1.5 text-[13px] font-medium text-[#0F172A] hover:text-[#C26D2D]"
                  >
                    <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{src.title}</span>
                  </a>
                  <p className="pl-5 font-mono text-[10px] text-[#94A3B8]">
                    Verified {src.verifiedAt}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
