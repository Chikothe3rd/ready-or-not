import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { EmployerMark } from "@/components/opportunities-explorer";
import { PageHeader } from "@/components/page-header";
import { getCurrentCandidateProfile, getProgrammes } from "@/lib/data/repository";
import { getApplicationPlans, getCandidateDocumentsSummary } from "@/lib/data/store";
import { requirementDone } from "@/lib/journey";
import { countdown, todayInLusaka } from "@/lib/plan";

export const metadata: Metadata = { title: "Your applications" };

export default async function ApplicationsPage() {
  const [profile, programmes, plans, docs] = await Promise.all([getCurrentCandidateProfile(), getProgrammes(), getApplicationPlans(), getCandidateDocumentsSummary()]);
  const today = todayInLusaka();
  const types = docs.map((d) => d.documentType);
  const rows = plans.flatMap((plan) => {
    const programme = programmes.find((p) => p.slug === plan.programmeSlug);
    return programme ? [{ plan, programme, date: plan.submitted ? plan.interviewOn : plan.closesOn }] : [];
  }).sort((a, b) => (a.date ?? "9").localeCompare(b.date ?? "9"));

  return (
    <AppShell profile={profile}>
      <PageHeader title="Your applications" />
      {rows.length ? (
        <ul className="divide-y divide-line border-y border-line">
          {rows.map(({ plan, programme: p, date }) => {
            const done = p.requirements.filter((r) => requirementDone(r.code, types, plan.ticked)).length;
            return (
              <li key={p.slug}>
                <Link href={`/applications/${p.slug}`} className="flex items-center gap-4 py-4 hover:bg-soft sm:px-3">
                  <EmployerMark programme={p} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[17px] font-bold leading-tight">{p.organisation.name}</span>
                    <span className="mt-1 block text-[15px] text-muted">
                      {plan.submitted ? "Submitted" : `${done} of ${p.requirements.length} documents ready`}
                      {date && <strong className="ml-3 text-ink">{plan.submitted ? `Interview: ${countdown(today, date).toLowerCase()}` : countdown(today, date)}</strong>}
                    </span>
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="panel p-7">
          <p className="text-[18px] font-bold">No applications yet</p>
          <p className="mt-1 text-muted">Add a job, and you’ll get its checklist and a plan up to the closing date.</p>
        </div>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/opportunities" className={`btn ${rows.length ? "btn-quiet" : "btn-main"}`}>Add a job</Link>
        <Link href="/studio" className="btn btn-quiet">My documents and drafts</Link>
      </div>
    </AppShell>
  );
}
