"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { BrandLogo } from "./brand-logo";
import type { DisciplineTrack } from "@/lib/types";

export function LoginForm({ supabaseEnabled }: { supabaseEnabled: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (supabaseEnabled) {
        const supabase = createClient();
        if (!supabase) throw new Error("Supabase client unavailable.");
        const { error: authErr } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (authErr) throw authErr;
        router.push("/dashboard");
        router.refresh();
        return;
      }

      // Preview mode when Supabase project slot is pending connection
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email || "candidate@preview.readyornot.zm",
          fullName: email.split("@")[0] || "Graduate Candidate",
        }),
      });
      if (!res.ok) throw new Error("Could not enter preview session.");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F6] px-4 py-12">
      <div className="w-full max-w-[400px]">
        <div className="mb-8 flex justify-center">
          <Link href="/">
            <BrandLogo size="lg" />
          </Link>
        </div>

        <div className="card-minimal p-7 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <h1 className="text-xl font-semibold tracking-[-0.02em] text-[#0F172A]">
            Welcome back
          </h1>
          <p className="mt-1 text-[13px] text-[#64748B]">
            Sign in to continue your tailored career readiness journey.
          </p>

          {!supabaseEnabled && (
            <div className="mt-4 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 text-[12px] leading-relaxed text-[#92400E]">
              <span className="font-semibold">Preview mode active:</span> Cloud database
              link is pending Supabase slot setup. Enter any email to explore your
              personalized workspace right now.
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-[12px] font-medium text-[#334155]"
              >
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@unza.zm"
                className="mt-1.5 w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2.5 text-[14px] text-[#0F172A] outline-none transition-colors focus:border-[#0F172A] focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-[12px] font-medium text-[#334155]"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required={supabaseEnabled}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2.5 text-[14px] text-[#0F172A] outline-none transition-colors focus:border-[#0F172A] focus:bg-white"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-[#FEF2F2] px-3 py-2 text-[12px] text-[#B91C1C]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-[14px] font-medium disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  {supabaseEnabled ? "Sign in" : "Continue to workspace"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="mt-5 text-center text-[13px] text-[#64748B]">
          New to Ready or Not?{" "}
          <Link
            href="/signup"
            className="font-medium text-[#0F172A] underline decoration-[#E7E5E4] underline-offset-4 hover:decoration-[#C26D2D]"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export function SignupForm({
  supabaseEnabled,
  tracks,
}: {
  supabaseEnabled: boolean;
  tracks: DisciplineTrack[];
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [disciplineSlug, setDisciplineSlug] = useState(
    tracks.find((t) => t.slug === "software-engineering")?.slug ||
      tracks[0]?.slug ||
      "business-admin"
  );
  const [universityName, setUniversityName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (supabaseEnabled) {
        const supabase = createClient();
        if (!supabase) throw new Error("Supabase client unavailable.");
        const { error: authErr } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              primary_discipline_slug: disciplineSlug,
            },
          },
        });
        if (authErr) throw authErr;
        router.push("/dashboard");
        router.refresh();
        return;
      }

      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName || "Graduate Candidate",
          email: email || "candidate@preview.readyornot.zm",
          primaryDisciplineSlug: disciplineSlug,
          universityName,
        }),
      });
      if (!res.ok) throw new Error("Could not create preview profile.");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F6] px-4 py-12">
      <div className="w-full max-w-[440px]">
        <div className="mb-8 flex justify-center">
          <Link href="/">
            <BrandLogo size="lg" />
          </Link>
        </div>

        <div className="card-minimal p-7 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <h1 className="text-xl font-semibold tracking-[-0.02em] text-[#0F172A]">
            Create your account
          </h1>
          <p className="mt-1 text-[13px] text-[#64748B]">
            Pick your discipline so every visual lesson and simulation fits your degree.
          </p>

          {!supabaseEnabled && (
            <div className="mt-4 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 text-[12px] leading-relaxed text-[#92400E]">
              <span className="font-semibold">Preview mode active:</span> Your profile
              saves in-browser now and seamlessly connects once Supabase is linked.
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="signup-name"
                className="block text-[12px] font-medium text-[#334155]"
              >
                Full name
              </label>
              <input
                id="signup-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Mwila Banda"
                className="mt-1.5 w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2.5 text-[14px] text-[#0F172A] outline-none focus:border-[#0F172A] focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="signup-email"
                className="block text-[12px] font-medium text-[#334155]"
              >
                Email address
              </label>
              <input
                id="signup-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@unza.zm"
                className="mt-1.5 w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2.5 text-[14px] text-[#0F172A] outline-none focus:border-[#0F172A] focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="signup-discipline"
                className="block text-[12px] font-medium text-[#334155]"
              >
                Primary discipline / degree background
              </label>
              <select
                id="signup-discipline"
                value={disciplineSlug}
                onChange={(e) => setDisciplineSlug(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2.5 text-[14px] text-[#0F172A] outline-none focus:border-[#0F172A] focus:bg-white"
              >
                {tracks.map((track) => (
                  <option key={track.slug} value={track.slug}>
                    {track.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="signup-university"
                className="block text-[12px] font-medium text-[#334155]"
              >
                University / Institution{" "}
                <span className="font-normal text-[#94A3B8]">(optional)</span>
              </label>
              <input
                id="signup-university"
                type="text"
                value={universityName}
                onChange={(e) => setUniversityName(e.target.value)}
                placeholder="e.g., UNZA, CBU, Mulungushi, ZCAS"
                className="mt-1.5 w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2.5 text-[14px] text-[#0F172A] outline-none focus:border-[#0F172A] focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="signup-password"
                className="block text-[12px] font-medium text-[#334155]"
              >
                Password
              </label>
              <input
                id="signup-password"
                type="password"
                required={supabaseEnabled}
                minLength={supabaseEnabled ? 8 : undefined}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={supabaseEnabled ? "At least 8 characters" : "Optional in preview"}
                className="mt-1.5 w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2.5 text-[14px] text-[#0F172A] outline-none focus:border-[#0F172A] focus:bg-white"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-[#FEF2F2] px-3 py-2 text-[12px] text-[#B91C1C]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-[14px] font-medium disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  {supabaseEnabled ? "Create account" : "Launch my tailored workspace"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="mt-5 text-center text-[13px] text-[#64748B]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-[#0F172A] underline decoration-[#E7E5E4] underline-offset-4 hover:decoration-[#C26D2D]"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
