import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { getCurrentCandidateProfile } from "@/lib/data/repository";

export const metadata: Metadata = { title: "Practice" };

const GROUPS: Array<{ title: string; items: Array<[href: string, title: string, text: string, time: string]> }> = [
  { title: "Tests", items: [
    ["/train/aptitude", "Aptitude", "Numbers, reading and logic, against the clock.", "8 to 10 min"],
    ["/train/psychometric", "Workplace judgement", "Choose the best and worst thing to do.", "10 min"],
    ["/train/technical", "Technical", "Questions from your own field, and a timed essay.", "10 to 30 min"],
  ] },
  { title: "Interviews", items: [
    ["/train/speaking", "Answer aloud", "Two minutes a question. Record yourself, then compare.", "5 min"],
    ["/train/interviews", "Mock interview", "Type your answers to an interviewer who follows up on your CV.", "15 min"],
  ] },
  { title: "Skills", items: [
    ["/train/coding", "Python tasks", "Short tasks with real tests, run in your browser.", "10 min"],
    ["/learn/cards", "Flashcards", "The words your interviewers will use.", "5 min"],
    ["/learn", "Short lessons", "One idea, one picture, one question.", "5 min"],
  ] },
  { title: "Put it together", items: [
    ["/simulations", "Full practice run", "Every step of one employer’s process, tracked from start to finish.", "1 to 2 hours"],
  ] },
];

export default async function TrainPage() {
  const profile = await getCurrentCandidateProfile();
  return (
    <AppShell profile={profile}>
      <PageHeader title="Practice">Not sure where to begin? <Link href="/session" className="link">Do today’s 15-minute session.</Link></PageHeader>
      <div className="grid gap-x-10 gap-y-9 md:grid-cols-2">
        {GROUPS.map((g) => (
          <section key={g.title}>
            <h2 className="text-[20px] font-bold">{g.title}</h2>
            <ul className="mt-2 divide-y divide-line border-y border-line">
              {g.items.map(([href, title, text, time]) => (
                <li key={href}>
                  <Link href={href} className="flex items-center gap-3 py-3.5 hover:bg-soft sm:px-2">
                    <span className="flex-1"><span className="flex flex-wrap items-baseline justify-between gap-x-3"><strong className="text-[17px]">{title}</strong><span className="text-[14px] text-muted">{time}</span></span><span className="block text-[15px] text-muted">{text}</span></span>
                    <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </AppShell>
  );
}
