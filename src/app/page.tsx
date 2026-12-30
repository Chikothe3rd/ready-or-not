import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { QuestionCheck } from "@/components/question-check";
import { getProgrammes } from "@/lib/data/repository";
import { countdown, formatDate, todayInLusaka } from "@/lib/plan";

const STEPS = [
  ["Choose a job", "See what it asks for, when it closes and how people are chosen."],
  ["Get your documents ready", "Tick off each paper, and follow a plan that ends a day before the deadline."],
  ["Practice 15 minutes a day", "Five quick questions, one answer spoken aloud and five cards, picked for your field."],
  ["Walk into the interview prepared", "Do a full mock interview, then see which part still needs work."],
];

export default async function LandingPage() {
  const programmes = await getProgrammes();
  const today = todayInLusaka();
  const open = programmes
    .filter((p) => p.closesAt && p.closesAt.slice(0, 10) >= today)
    .sort((a, b) => a.closesAt!.localeCompare(b.closesAt!));

  return (
    <div>
      <header className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <BrandLogo size="sm" />
        <Link href="/login" className="flex min-h-11 items-center px-2 text-[15px] font-semibold">Sign in</Link>
      </header>

      <main>
        <section className="mx-auto grid max-w-5xl items-center gap-10 px-4 pb-16 pt-8 sm:px-6 md:grid-cols-2 md:gap-14 md:pt-14">
          <div>
            <h1 className="text-[38px] font-extrabold leading-[1.08] tracking-tight sm:text-[50px]">Practice the job process before it counts.</h1>
            <p className="mt-5 max-w-lg text-[18px] leading-relaxed text-muted">
              Graduates in Zambia often meet their first aptitude test and panel interview on the day it matters. Here you can fail first, learn why, and try again.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/start" className="btn btn-main">Start practicing</Link>
              <Link href="/opportunities" className="btn btn-quiet">See the jobs</Link>
            </div>
            <p className="mt-3 text-[14px] text-muted">Free. No account needed to start.</p>
          </div>
          <div className="panel p-5 shadow-[0_18px_50px_-28px_rgb(15_70_42/0.45)] sm:p-7">
            <p className="mb-4 text-[14px] font-semibold text-brand">Try one now</p>
            <QuestionCheck
              question={{
                id: "landing",
                prompt: "A shop’s monthly sales grow from K240,000 to K300,000. Its costs rise from K190,000 to K225,000. How much did profit grow?",
                options: ["25%", "40%", "50%", "60%"],
                correctIndex: 2,
                explanation: "Profit was K50,000 and is now K75,000. That is K25,000 more, or half of the old profit.",
              }}
            />
          </div>
        </section>

        <section className="bg-soft">
          <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
            <h2 className="text-[28px] font-bold tracking-tight">How it works</h2>
            <ol className="mt-7 grid gap-x-10 gap-y-7 sm:grid-cols-2">
              {STEPS.map(([title, text], i) => (
                <li key={title} className="flex gap-4">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand font-bold text-white">{i + 1}</span>
                  <div>
                    <h3 className="text-[18px] font-bold">{title}</h3>
                    <p className="mt-1 leading-relaxed text-muted">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
          {open.length > 0 && (
            <>
              <h2 className="text-[28px] font-bold tracking-tight">Closing soon</h2>
              <ul className="mt-5 divide-y divide-line border-y border-line">
                {open.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/opportunities/${p.slug}`} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-4 hover:bg-soft sm:px-3">
                      <span><span className="block text-[17px] font-bold">{p.organisation.name}</span><span className="text-muted">{p.title}</span></span>
                      <span className="text-[15px]"><strong>{countdown(today, p.closesAt!.slice(0, 10))}</strong> <span className="text-muted">({formatDate(p.closesAt!.slice(0, 10))})</span></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
          <div className="mt-12 max-w-2xl">
            <h2 className="text-[28px] font-bold tracking-tight">Your words stay yours</h2>
            <p className="mt-3 text-[17px] leading-relaxed text-muted">
              Some employers refuse applications written with AI. Where that is the rule, this app gives you a blank page, a word count and nothing else. It never writes an application for you.
            </p>
            <Link href="/start" className="btn btn-main mt-6">Start practicing</Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <p className="mx-auto max-w-5xl px-4 py-6 text-[13px] leading-relaxed text-muted sm:px-6">
          Independent practice, based on what employers publish. Not made or approved by any employer listed here.
        </p>
      </footer>
    </div>
  );
}
