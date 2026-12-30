"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Briefcase, ClipboardList, Dumbbell, LineChart, Sun } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { CandidateProfile } from "@/lib/types";
import { BrandLogo } from "./brand-logo";

const NAV = [
  { href: "/dashboard", label: "Today", icon: Sun, also: ["/session", "/start"] },
  { href: "/opportunities", label: "Jobs", icon: Briefcase, also: [] },
  { href: "/applications", label: "Applications", icon: ClipboardList, also: ["/studio"] },
  { href: "/train", label: "Practice", icon: Dumbbell, also: ["/learn", "/simulations"] },
  { href: "/readiness", label: "Progress", icon: LineChart, also: [] },
];

export function AppShell({ children, profile }: { children: React.ReactNode; profile?: CandidateProfile | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const signedIn = profile?.authMode === "supabase";
  const isActive = (item: (typeof NAV)[number]) => [item.href, ...item.also].some((h) => pathname.startsWith(h));

  async function signOut() {
    await createClient()?.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col pb-[72px] md:pb-0">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:p-3">
        Skip to content
      </a>
      <header className="sticky top-0 z-30 border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" aria-label="Ready or Not, home">
            <BrandLogo size="sm" />
          </Link>
          <nav className="hidden h-full md:flex" aria-label="Main">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item) ? "page" : undefined}
                className={`flex items-center border-b-2 px-3.5 text-[15px] font-medium lg:px-4 ${
                  isActive(item) ? "border-brand text-ink" : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-1 text-[14px] font-medium">
            {profile?.role === "admin" && (
              <Link href="/admin" className="flex min-h-11 items-center px-2 text-muted hover:text-ink">Admin</Link>
            )}
            {signedIn ? (
              <button type="button" onClick={signOut} className="min-h-11 px-2 text-muted hover:text-ink">Sign out</button>
            ) : (
              <Link href="/signup" className="link flex min-h-11 items-center px-2">Save my progress</Link>
            )}
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">{children}</main>

      <footer className="border-t border-line">
        <p className="mx-auto max-w-5xl px-4 py-5 text-[13px] leading-relaxed text-muted sm:px-6">
          Independent practice, based on what employers publish. Not made or approved by any employer listed here.
        </p>
      </footer>

      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden" aria-label="Main, phone">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold ${active ? "text-brand" : "text-muted"}`}
            >
              <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.8} aria-hidden />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
