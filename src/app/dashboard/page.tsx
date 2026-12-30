import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Check } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { ClaimGuestData, SessionButton } from "@/components/today-client";
import { getCurrentCandidateProfile, getProgrammes } from "@/lib/data/repository";
import { getApplicationPlans, getCandidateDocumentsSummary, getReadiness, hasGuestData } from "@/lib/data/store";
import { START_ACTIONS } from "@/lib/onboarding";
import { requirementDone } from "@/lib/journey";
import { countdown, daysBetween, formatDate, todayInLusaka } from "@/lib/plan";

export const metadata: Metadata = { title: "Today" };

export default async function TodayPage() {
  const profile = await getCurrentCandidateProfile();
  if (!profile?.onboarded) redirect("/start");
  const [programmes, plans, docs, readiness, guest] = await Promise.all([
    getProgrammes(), getApplicationPlans(), getCandidateDocumentsSummary(), getReadiness(), hasGuestData(),
  ]);
  const today = todayInLusaka();
  const types = docs.map((d) => d.documentType);

  // The application with the nearest date still to come is the one to work on.
  const target = plans
    .flatMap((plan) => {
      const programme = programmes.find((p) => p.slug === plan.programmeSlug);
      const date = plan.submitted ? plan.interviewOn : plan.closesOn;
      return programme && !(date && date < today) ? [{ plan, programme, date }] : [];
    })
    .sort((a, b) => (a.date ?? "9").localeCompare(b.date ?? "9"))[0];

  const missing = target ? target.programme.requirements.filter((r) => r.mandatory && !requirementDone(r.code, types, target.plan.ticked)) : [];
  const docsDone = target ? missing.length === 0 : false;
  const urgent = target?.date ? daysBetween(today, target.date) <= 7 : false;
  const practiced = readiness.pillars.some((p) => p.key !== "application" && p.score !== null);
  const interviewed = (readiness.pillars.find((p) => p.key === "interview")?.score ?? 0) >= 75;

  const steps = [
    { label: "Choose a job", done: Boolean(target), href: "/opportunities" },
    { label: target ? `Documents: ${target.programme.requirements.length - missing.length} of ${target.programme.requirements.length}` : "Documents", done: docsDone, href: target ? `/applications/${target.programme.slug}` : "/studio" },
    { label: "Practice", done: practiced && readiness.coveragePct >= 55, href: "/train" },
    { label: "Mock interview", done: interviewed, href: "/train/interviews" },
  ];
  const start = START_ACTIONS[profile.startWith ?? "speaking"];
  const current = steps.findIndex((s) => !s.done);
  const firstName = profile.fullName && profile.fullName !== "Graduate" ? `, ${profile.fullName.split(" ")[0]}` : "";

  return (
    <AppShell profile={profile}>
      {profile.authMode === "supabase" && guest && <ClaimGuestData />}
      <h1 className="text-[28px] font-bold tracking-tight sm:text-[34px]">Hello{firstName}</h1>

      <ol className="mt-6 grid grid-cols-2 gap-2 md:grid-cols-4">
        {steps.map((s, i) => (
          <li key={i}>
            <Link href={s.href} aria-current={i === current ? "step" : undefined}
              className={`flex min-h-14 items-center gap-2.5 rounded-lg px-3 py-2 text-[14px] font-semibold leading-tight ${i === current ? "bg-ink text-white" : s.done ? "bg-brand-soft text-brand-dark" : "bg-soft text-muted"}`}>
              <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[13px] ${i === current ? "bg-white text-ink" : s.done ? "bg-brand text-white" : "bg-white"}`}>
                {s.done ? <Check className="h-3.5 w-3.5" aria-label="Done" /> : i + 1}
              </span>
              {s.label}
            </Link>
          </li>
        ))}
      </ol>

      <div className="mt-6 grid gap-5 md:grid-cols-[1.25fr_1fr]">
        <section className="rounded-xl bg-brand p-6 text-white sm:p-8">
          <h2 className="text-[24px] font-bold leading-tight">Today’s session</h2>
          <p className="mt-2 max-w-md text-[16px] leading-relaxed text-white/90">Five quick questions, one answer aloud and five cards. About 15 minutes.</p>
          <SessionButton today={today} />
        </section>

        <section className="panel p-6 sm:p-7">
          {target ? (
            <>
              <p className="text-[15px] text-muted">{target.plan.submitted ? "Interview with" : "Applying to"}</p>
              <h2 className="text-[20px] font-bold leading-tight">{target.programme.organisation.name}</h2>
              {target.date ? (
                <p className={`mt-3 text-[17px] font-bold ${urgent ? "text-warn" : ""}`}>{countdown(today, target.date)} <span className="font-normal text-muted">({formatDate(target.date)})</span></p>
              ) : (
                <p className="mt-3 text-[15px] text-muted">No date yet. Add one when you know it.</p>
              )}
              {!target.plan.submitted && missing[0] && <p className="mt-3 text-[15px]"><strong>Next:</strong> {missing[0].label}</p>}
              {!target.plan.submitted && !missing.length && <p className="mt-3 text-[15px]"><strong>Next:</strong> submit your application</p>}
              <Link href={`/applications/${target.programme.slug}`} className="btn btn-quiet mt-5 w-full">Open my plan</Link>
            </>
          ) : (
            <>
              <h2 className="text-[20px] font-bold leading-tight">Pick a job to aim for</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">You’ll get its checklist, its closing date and a plan for each day.</p>
              <Link href="/opportunities" className="btn btn-quiet mt-5 w-full">See the jobs</Link>
            </>
          )}
        </section>
      </div>

      {!practiced && profile.startWith && (
        <section className="mt-9 flex flex-wrap items-center justify-between gap-4 border-y border-line py-5">
          <div>
            <h2 className="text-[20px] font-bold">After that: {start.title.charAt(0).toLowerCase() + start.title.slice(1)}</h2>
            <p className="text-[16px] text-muted">{start.why}</p>
          </div>
          <Link href={start.href(target?.programme.slug)} className="btn btn-quiet">{start.cta}</Link>
        </section>
      )}

      {readiness.next.length > 0 && practiced && (
        <section className="mt-9">
          <h2 className="text-[20px] font-bold">What would help most</h2>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {readiness.next.map((n) => (
              <li key={n.title} className="flex flex-wrap items-center justify-between gap-x-4 py-2">
                <span className="text-[16px]">{n.title}</span>
                <Link href={n.href} className="link flex min-h-11 items-center">{n.cta}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="mt-8 text-[15px] text-muted">Studied something else, or changed your mind? <Link className="link" href="/start">Change your field or job</Link></p>
    </AppShell>
  );
}
