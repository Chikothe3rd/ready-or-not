import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { EmployerMark } from "@/components/opportunities-explorer";
import { AddApplication } from "@/components/application-plan";
import { PageHeader } from "@/components/page-header";
import { getCurrentCandidateProfile, getProgrammeBySlug } from "@/lib/data/repository";
import { getApplicationPlans } from "@/lib/data/store";
import { countdown, formatDate, todayInLusaka } from "@/lib/plan";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProgrammeBySlug((await params).slug);
  return p ? { title: `${p.organisation.name}: ${p.title}`, description: p.summary } : {};
}

export default async function ProgrammePage({ params }: Props) {
  const { slug } = await params;
  const [programme, profile, plans] = await Promise.all([getProgrammeBySlug(slug), getCurrentCandidateProfile(), getApplicationPlans()]);
  if (!programme) notFound();
  const today = todayInLusaka();
  const closes = programme.closesAt?.slice(0, 10) ?? null;
  const stages = programme.stages.filter((s) => s.stageType !== "offer");
  const funnel = programme.funnelMetrics.stages ?? [];
  const most = funnel[0]?.count ?? 1;

  return (
    <AppShell profile={profile}>
      <PageHeader title={programme.organisation.name} back={{ href: "/opportunities", label: "Graduate jobs" }}>{programme.title}</PageHeader>

      <div className="grid gap-8 md:grid-cols-[1fr_300px]">
        <div className="space-y-9">
          <div className="flex gap-4">
            <EmployerMark programme={programme} large />
            <p className="text-[17px] leading-relaxed">{programme.summary}</p>
          </div>

          {programme.isFlagship && (
            <section>
              <h2 className="text-[20px] font-bold">Can I apply?</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[16px]">{programme.eligibilitySummary.map((e) => <li key={e}>{e}</li>)}</ul>
            </section>
          )}

          <section>
            <h2 className="text-[20px] font-bold">{programme.isFlagship ? "The steps to practice" : "A typical graduate process"}</h2>
            <p className="mt-1 text-[15px] text-muted">
              {!programme.isFlagship
                ? "We couldn’t find this employer’s own steps, so these are the usual ones."
                : programme.slug.startsWith("kobold")
                  ? "The advert lists the documents and the statement. The practice steps after that are ours."
                  : "Based on what the employer publishes. Times and pass marks are ours."}
            </p>
            <ol className="mt-4 space-y-4">
              {stages.map((s, i) => (
                <li key={s.order} className="flex gap-4">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-soft text-[15px] font-bold">{i + 1}</span>
                  <div><h3 className="font-bold">{s.title}</h3><p className="text-[15px] text-muted">{s.description}</p></div>
                </li>
              ))}
            </ol>
          </section>

          {funnel.length > 0 && (
            <section>
              <h2 className="text-[20px] font-bold">How many people get through?</h2>
              <p className="mt-1 text-[15px] text-muted">The employer’s figures for its {programme.funnelMetrics.year} group.</p>
              <ul className="mt-4 space-y-3">
                {funnel.map((f) => (
                  <li key={f.label}>
                    <div className="flex justify-between text-[15px]"><span>{f.label}</span><strong className="tabular-nums">{f.suffix === "+" ? `over ${f.count}` : f.count}</strong></div>
                    <div className="mt-1 h-2.5 rounded-full bg-soft"><div className="h-full rounded-full bg-brand" style={{ width: `${Math.max(1.5, (f.count / most) * 100)}%` }} /></div>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>

        <aside className="order-first space-y-6 md:order-none">
          <div className="panel p-5">
            {closes ? (
              <><p className="text-[20px] font-bold">{countdown(today, closes)}</p><p className="text-[15px] text-muted">{closes < today ? "Closed" : "Closes"} {formatDate(closes)}</p></>
            ) : (
              <><p className="text-[17px] font-bold">No date confirmed</p><p className="text-[15px] text-muted">Check the employer’s site before you apply.</p></>
            )}
            <div className="mt-4"><AddApplication slug={slug} added={plans.some((p) => p.programmeSlug === slug)} /></div>
          </div>
          <div>
            <h2 className="font-bold">What you’ll need</h2>
            {!programme.isFlagship && <p className="text-[14px] text-muted">Usual papers. Check the advert.</p>}
            <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px]">{programme.requirements.map((r) => <li key={r.code}>{r.label}{r.constraintNote && <span className="text-muted"> ({r.constraintNote})</span>}</li>)}</ul>
          </div>
          <div className={`note ${programme.aiWritingPolicy === "strictly_prohibited" ? "note-bad" : ""}`}>
            <strong className="block">{programme.aiWritingPolicy === "strictly_prohibited" ? "No AI writing" : "Using AI"}</strong>{programme.aiPolicyNotes}
          </div>
          <div>
            <h2 className="font-bold">Source</h2>
            {programme.sources.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noreferrer" className="link mt-1 flex items-start gap-1.5 py-1 text-[15px]"><ExternalLink className="mt-1 h-3.5 w-3.5 shrink-0" aria-hidden />{s.title}</a>
            ))}
            {programme.isFlagship && <p className="text-[13px] text-muted">Checked {formatDate(programme.lastVerifiedAt)}</p>}
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
