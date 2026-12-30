import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  FileText,
  Lock,
  MessageSquare,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { LandingDisciplinePreview } from "@/components/landing-discipline-preview";
import {
  getCurrentCandidateProfile,
  getDisciplineTracks,
  getProgrammes,
} from "@/lib/data/repository";
import { TOTAL_LEARNING_LESSONS_COUNT } from "@/lib/data/seed-data";

export default async function HomePage() {
  const [tracks, programmes, profile] = await Promise.all([
    getDisciplineTracks(),
    getProgrammes(),
    getCurrentCandidateProfile(),
  ]);

  const flagships = programmes.filter((p) => p.isFlagship);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#0F172A]">
      {/* Minimal Header */}
      <header className="sticky top-0 z-30 border-b border-[#E7E5E4] bg-[#FAF9F6]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/">
            <BrandLogo size="md" />
          </Link>
          <nav className="hidden items-center gap-6 text-[13px] font-medium text-[#475569] md:flex">
            <Link href="/opportunities" className="hover:text-[#0F172A]">
              Opportunities ({programmes.length})
            </Link>
            <Link href="/learn" className="hover:text-[#0F172A]">
              Visual Learn ({tracks.length} tracks)
            </Link>
            <Link href="/train" className="hover:text-[#0F172A]">
              Train Hub
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            {profile ? (
              <Link
                href="/dashboard"
                className="btn-primary rounded-lg px-4 py-2 text-[13px] font-medium"
              >
                Open Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-lg px-3 py-2 text-[13px] font-medium text-[#475569] hover:text-[#0F172A]"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="btn-primary rounded-lg px-4 py-2 text-[13px] font-medium"
                >
                  Create account
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 sm:pt-24 lg:px-8">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E7E5E4] bg-white px-3 py-1 text-[12px] font-medium text-[#475569]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" />
            Zambia-first Graduate Career Readiness Platform
          </div>

          <h1 className="mt-6 text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-[#0F172A] sm:text-6xl">
            From graduate to career-ready professional.
          </h1>

          <p className="mt-6 max-w-2xl text-[17px] leading-relaxed text-[#475569]">
            We don&apos;t just help graduates find jobs. We prepare them to compete,
            perform, and succeed with company-specific simulations across{" "}
            <span className="font-medium text-[#0F172A]">
              {programmes.length} Zambian employers
            </span>
            ,{" "}
            <span className="font-medium text-[#0F172A]">
              {tracks.length} discipline-tailored tracks
            </span>
            , visual concept learning, and CV-grounded AI interviews.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href={profile ? "/dashboard" : "/signup"}
              className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-[14px] font-medium"
            >
              {profile ? "Continue preparing" : "Create free account"}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/opportunities"
              className="inline-flex items-center gap-2 rounded-xl border border-[#E7E5E4] bg-white px-5 py-3 text-[14px] font-medium text-[#0F172A] hover:border-[#0F172A]/40"
            >
              <Briefcase className="h-4 w-4 text-[#C26D2D]" />
              Explore {programmes.length} Zambia programmes
            </Link>
          </div>
        </div>

        {/* Crisp Metrics Strip */}
        <div className="mt-14 grid grid-cols-2 gap-4 border-t border-[#E7E5E4] pt-8 sm:grid-cols-4">
          {[
            { value: String(programmes.length), label: "Zambian employer journeys" },
            { value: String(tracks.length), label: "Discipline-tailored tracks" },
            { value: String(TOTAL_LEARNING_LESSONS_COUNT), label: "Visual concept lessons" },
            { value: "AI-Safe", label: "Employer policy enforcement" },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="font-mono text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-3xl">
                {stat.value}
              </p>
              <p className="mt-1 text-[13px] text-[#64748B]">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Flagship Researched Simulations */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#C26D2D]">
              Flagship Simulations
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">
              Modeled on real Zambian recruitment journeys
            </h2>
          </div>
          <Link
            href="/opportunities?flagship=true"
            className="inline-flex items-center gap-1 text-[13px] font-medium text-[#0F172A] hover:text-[#C26D2D]"
          >
            View all {programmes.length} employers
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {flagships.map((prog) => (
            <Link
              key={prog.slug}
              href={`/opportunities/${prog.slug}`}
              className="card-minimal group flex flex-col justify-between p-6 transition-all hover:border-[#0F172A]/30"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-xl font-mono text-[13px] font-semibold text-white"
                    style={{ backgroundColor: prog.organisation.brandColor }}
                  >
                    {prog.organisation.logoInitials}
                  </div>
                  {prog.aiWritingPolicy === "strictly_prohibited" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF2F2] px-2.5 py-1 text-[11px] font-medium text-[#B91C1C]">
                      <Lock className="h-3 w-3" />
                      AI Prohibited
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FFFBEB] px-2.5 py-1 text-[11px] font-medium text-[#B45309]">
                      <ShieldAlert className="h-3 w-3" />
                      Feedback Only
                    </span>
                  )}
                </div>

                <p className="mt-5 font-mono text-[11px] uppercase tracking-wider text-[#64748B]">
                  {prog.organisation.sector}
                </p>
                <h3 className="mt-1 text-lg font-semibold tracking-[-0.02em] text-[#0F172A] group-hover:text-[#C26D2D]">
                  {prog.organisation.name}
                </h3>
                <p className="text-[13px] font-medium text-[#334155]">{prog.title}</p>
                <p className="mt-3 text-[13px] leading-relaxed text-[#64748B]">
                  {prog.summary}
                </p>
              </div>

              <div className="mt-6 border-t border-[#E7E5E4] pt-4">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-mono text-[#475569]">
                    {prog.stages.length} stages · ~{prog.estimatedMinutes} min
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#0F172A] group-hover:text-[#C26D2D]">
                    Blueprint
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
                {prog.funnelMetrics.stages && (
                  <p className="mt-2 font-mono text-[11px] text-[#15803D]">
                    2025 benchmark: 500+ → 136 → 50 → 20 → 10 selected
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>

        {/* All 14 Zambian Employers Strip */}
        <div className="mt-8 rounded-2xl border border-[#E7E5E4] bg-white p-6">
          <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
            Also Simulated — Banking, Telecoms, Audit, Energy & FMCG
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {programmes
              .filter((p) => !p.isFlagship)
              .map((prog) => (
                <Link
                  key={prog.slug}
                  href={`/opportunities/${prog.slug}`}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-1.5 text-[13px] font-medium text-[#0F172A] hover:border-[#0F172A]/40"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: prog.organisation.brandColor }}
                  />
                  {prog.organisation.name}
                </Link>
              ))}
          </div>
        </div>
      </section>

      {/* Interactive Discipline Tailoring Preview */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#15803D]">
            Tailored to Your Degree & Background
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">
            Every journey adapts to your discipline
          </h2>
          <p className="mt-2 text-[14px] text-[#475569]">
            Select a track below to preview how visual concepts, assessment stages, and
            CV-grounded AI interviews adapt to your field.
          </p>
        </div>

        <div className="mt-6">
          <LandingDisciplinePreview tracks={tracks} />
        </div>
      </section>

      {/* Core Capabilities Row */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              icon: BookOpen,
              title: "Visual Concept Learning Lab",
              body: "Understand fundamentals visually — flow diagrams, architecture layers, formulas, and matrices — with instant concept checks.",
              href: "/learn",
              cta: "Explore visual lessons",
            },
            {
              icon: MessageSquare,
              title: "CV-Grounded AI Virtual Interviews",
              body: "Attach your CV and cover letter so Screening, Technical, Panel, and Final interviews challenge your real experience and grade every answer.",
              href: "/train",
              cta: "Preview interview centre",
            },
            {
              icon: FileText,
              title: "AI-Policy-Safe Application Studio",
              body: "Enforces employer rules automatically — disabling AI drafting where prohibited (like KoBold) while still preparing your oral defence.",
              href: "/studio",
              cta: "View studio rules",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href={item.href}
                className="card-minimal flex flex-col justify-between p-6 hover:border-[#0F172A]/30"
              >
                <div>
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FAF9F6] text-[#0F172A] border border-[#E7E5E4]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-[16px] font-semibold text-[#0F172A]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#475569]">
                    {item.body}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1 text-[13px] font-medium text-[#C26D2D]">
                  {item.cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Minimal Bottom CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#0F172A] px-6 py-10 text-[#FAF9F6] sm:flex-row sm:items-center sm:px-10">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#F59E0B]">
              <Sparkles className="h-3.5 w-3.5" />
              Built for Zambian Graduates
            </div>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">
              Step into your next assessment prepared.
            </h2>
            <p className="mt-2 flex items-center gap-2 text-[13px] text-[#CBD5E1]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4ADE80]" />
              Choose your discipline track once and unlock tailored simulations across 14
              employers.
            </p>
          </div>
          <Link
            href="/signup"
            className="btn-copper inline-flex shrink-0 items-center gap-2 rounded-xl px-5 py-3 text-[14px] font-medium"
          >
            Create free account
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-[#E7E5E4] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-[12px] text-[#64748B] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <BrandLogo size="sm" />
          <p className="max-w-xl sm:text-right">
            Independent practice simulations based on publicly published recruitment
            information — not official employer assessments or endorsements.
          </p>
        </div>
      </footer>
    </div>
  );
}
