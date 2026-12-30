"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { countdown } from "@/lib/plan";
import type { DisciplineTrack, Programme } from "@/lib/types";

export function EmployerMark({ programme, large }: { programme: Programme; large?: boolean }) {
  return (
    <span aria-hidden className={`grid shrink-0 place-items-center rounded-lg font-bold text-white ${large ? "h-14 w-14 text-[17px]" : "h-11 w-11 text-[14px]"}`} style={{ backgroundColor: programme.organisation.brandColor }}>
      {programme.organisation.logoInitials}
    </span>
  );
}

export function OpportunitiesExplorer({ programmes, tracks, today, planned, initialDiscipline }: { programmes: Programme[]; tracks: DisciplineTrack[]; today: string; planned: string[]; initialDiscipline: string }) {
  const [query, setQuery] = useState("");
  const [field, setField] = useState(initialDiscipline);

  const { dated, others } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = programmes.filter(
      (p) => (field === "all" || p.eligibleDisciplineSlugs.includes(field)) &&
        (!q || `${p.title} ${p.organisation.name} ${p.organisation.sector}`.toLowerCase().includes(q))
    );
    const isOpen = (p: Programme) => Boolean(p.closesAt && p.closesAt.slice(0, 10) >= today);
    return { dated: list.filter(isOpen).sort((a, b) => a.closesAt!.localeCompare(b.closesAt!)), others: list.filter((p) => !isOpen(p)) };
  }, [programmes, field, query, today]);

  const row = (p: Programme) => (
    <li key={p.slug}>
      <Link href={`/opportunities/${p.slug}`} className="flex items-center gap-4 py-4 hover:bg-soft sm:px-3">
        <EmployerMark programme={p} />
        <span className="min-w-0 flex-1">
          <span className="block text-[17px] font-bold leading-tight">{p.organisation.name}</span>
          <span className="mt-0.5 block text-[15px] text-muted">{p.title}</span>
          <span className="mt-1 flex flex-wrap gap-x-4 text-[14px]">
            {p.closesAt && <span className="font-semibold text-warn">{countdown(today, p.closesAt.slice(0, 10))}</span>}
            {p.aiWritingPolicy === "strictly_prohibited" && <span className="text-bad">No AI writing</span>}
            {planned.includes(p.slug) && <span className="font-semibold text-brand">In your applications</span>}
          </span>
        </span>
        <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden />
      </Link>
    </li>
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label className="label" htmlFor="field">Your field</label>
          <select id="field" className="field" value={field} onChange={(e) => setField(e.target.value)}>
            <option value="all">All fields</option>
            {tracks.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}
          </select></div>
        <div><label className="label" htmlFor="search">Search</label>
          <input id="search" type="search" className="field" placeholder="Employer or sector" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
      </div>

      {dated.length > 0 && (
        <section className="mt-8">
          <h2 className="text-[20px] font-bold">Open now</h2>
          <ul className="mt-2 divide-y divide-line border-y border-line">{dated.map(row)}</ul>
        </section>
      )}
      {others.length > 0 && (
        <section className="mt-8">
          <h2 className="text-[20px] font-bold">Practice for these employers</h2>
          <p className="mt-1 max-w-2xl text-[15px] text-muted">We haven’t confirmed that these are open. Check the employer’s site, and practice so you’re ready when they are.</p>
          <ul className="mt-2 divide-y divide-line border-y border-line">{others.map(row)}</ul>
        </section>
      )}
      {!dated.length && !others.length && (
        <div className="panel mt-8 p-8 text-center">
          <p className="font-semibold">Nothing matches.</p>
          <button type="button" className="btn btn-quiet mt-4" onClick={() => { setQuery(""); setField("all"); }}>Show every job</button>
        </div>
      )}
    </div>
  );
}
