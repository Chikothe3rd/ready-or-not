import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { getCurrentCandidateProfile } from "@/lib/data/repository";
import { getReadiness } from "@/lib/data/store";
import { MIN_COVERAGE } from "@/lib/readiness";

export const metadata: Metadata = { title: "Your progress" };

export default async function ReadinessPage() {
  const [profile, r] = await Promise.all([getCurrentCandidateProfile(), getReadiness()]);
  const enough = r.coveragePct >= MIN_COVERAGE;
  return (
    <AppShell profile={profile}>
      <PageHeader title="Your progress" />
      <section className="flex flex-wrap items-center gap-x-8 gap-y-3 rounded-xl bg-ink p-6 text-white sm:p-8">
        <p className="text-[64px] font-extrabold leading-none tabular-nums">{r.coveragePct ? r.score : "–"}<span className="text-[22px] font-semibold text-white/70"> / 100</span></p>
        <div className="min-w-52 flex-1">
          <p className="text-[22px] font-bold">{r.band}</p>
          <p className="mt-1 text-[15px] leading-relaxed text-white/80">
            {enough ? "Based on your own results here. An employer may judge differently." : `You’ve tried parts worth ${r.coveragePct}% of the score. At ${MIN_COVERAGE}%, it can say how ready you are.`}
          </p>
        </div>
      </section>

      <section className="mt-9">
        <h2 className="text-[20px] font-bold">The six parts</h2>
        <ul className="mt-2 divide-y divide-line border-y border-line">
          {r.pillars.map((p) => (
            <li key={p.key} className="grid items-center gap-x-5 gap-y-1 py-4 sm:grid-cols-[1fr_200px_130px]">
              <div><strong className="text-[17px]">{p.label}</strong><p className="text-[14px] text-muted">{p.basis}</p></div>
              <div className="flex items-center gap-3">
                <div className="h-2.5 flex-1 rounded-full bg-soft"><div className={`h-full rounded-full ${(p.score ?? 0) >= 75 ? "bg-brand" : "bg-[#c27a1a]"}`} style={{ width: `${p.score ?? 0}%` }} /></div>
                <span className="w-16 text-right text-[15px] font-bold tabular-nums">{p.score === null ? "Not yet" : `${p.score}%`}</span>
              </div>
              <Link href={p.href} className="link flex min-h-11 items-center sm:justify-end">{p.cta}</Link>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[14px] text-muted">Aptitude, technical and interviews count for 20% each, documents and judgement for 15% each, and learning for 10%. Only the parts you’ve tried are counted.</p>
      </section>
    </AppShell>
  );
}
