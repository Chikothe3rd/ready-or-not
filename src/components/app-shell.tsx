"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Briefcase,
  FileText,
  Gauge,
  LayoutDashboard,
  Menu,
  ShieldCheck,
  Target,
  X,
} from "lucide-react";
import { BrandLogo } from "./brand-logo";
import type { CandidateProfile } from "@/lib/types";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/opportunities", label: "Opportunities", icon: Briefcase },
  { href: "/simulations", label: "Simulations", icon: Target },
  { href: "/learn", label: "Visual Learn", icon: BookOpen },
  { href: "/train", label: "Train Hub", icon: Gauge },
  { href: "/studio", label: "App Studio", icon: FileText },
  { href: "/readiness", label: "Readiness", icon: ShieldCheck },
];

export function AppShell({
  children,
  profile,
}: {
  children: React.ReactNode;
  profile?: CandidateProfile | null;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const items =
    profile?.role === "admin"
      ? [...NAV_ITEMS, { href: "/admin", label: "Owner Admin", icon: ShieldCheck }]
      : NAV_ITEMS;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#0F172A]">
      <header className="sticky top-0 z-30 border-b border-[#E7E5E4] bg-[#FAF9F6]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center">
            <BrandLogo size="sm" />
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            {items.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors ${
                    active
                      ? "bg-[#0F172A] text-[#FAF9F6]"
                      : "text-[#475569] hover:bg-[#E7E5E4]/60 hover:text-[#0F172A]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            {profile ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full border border-[#E7E5E4] bg-white px-3 py-1.5 text-[12px] font-medium text-[#0F172A] hover:border-[#0F172A]/30"
              >
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#C26D2D] text-[10px] font-semibold text-white">
                  {profile.fullName.slice(0, 1).toUpperCase()}
                </span>
                <span className="max-w-[120px] truncate">{profile.fullName}</span>
                {profile.authMode === "preview" && (
                  <span className="rounded bg-[#FEF3C7] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#92400E]">
                    PREVIEW
                  </span>
                )}
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-lg px-3 py-1.5 text-[13px] font-medium text-[#475569] hover:text-[#0F172A]"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="btn-primary rounded-lg px-3.5 py-1.5 text-[13px] font-medium"
                >
                  Create account
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E7E5E4] bg-white md:hidden"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-[#E7E5E4] bg-white px-4 py-3 md:hidden">
            <div className="grid grid-cols-2 gap-1.5">
              {items.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  (item.href !== "/dashboard" && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium ${
                      active
                        ? "bg-[#0F172A] text-white"
                        : "text-[#475569] hover:bg-[#FAF9F6]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
            {!profile && (
              <div className="mt-3 flex gap-2 border-t border-[#E7E5E4] pt-3">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-lg border border-[#E7E5E4] py-2 text-center text-[13px] font-medium"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary flex-1 rounded-lg py-2 text-center text-[13px] font-medium"
                >
                  Create account
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>

      <footer className="mt-16 border-t border-[#E7E5E4] bg-white/60">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-[12px] text-[#64748B] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <BrandLogo size="sm" />
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">
              From graduate to career-ready professional.
            </span>
          </div>
          <p className="max-w-xl sm:text-right">
            All company simulations are independent practice experiences modeled on
            publicly published recruitment information — not official employer assessments
            or endorsements.
          </p>
        </div>
      </footer>
    </div>
  );
}
