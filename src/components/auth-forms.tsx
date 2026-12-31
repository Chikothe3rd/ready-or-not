"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { CandidateProfile } from "@/lib/types";
import { BrandLogo } from "./brand-logo";

function AuthPage({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[420px] flex-col px-4 py-8 sm:justify-center">
      <Link href="/" className="mb-9 self-start" aria-label="Ready or Not, home"><BrandLogo size="md" /></Link>
      <h1 className="text-[30px] font-bold tracking-tight">{title}</h1>
      {intro && <p className="mt-2 text-[16px] leading-relaxed text-muted">{intro}</p>}
      <div className="mt-7">{children}</div>
    </main>
  );
}

function Field({ id, label, ...input }: { id: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return <div><label className="label" htmlFor={id}>{label}</label><input id={id} name={id} className="field" {...input} /></div>;
}

/** Turns the sign-in service's messages into plain words. */
function plain(message: string): string {
  if (/invalid login/i.test(message)) return "That email and password don’t match.";
  if (/not confirmed/i.test(message)) return "Open the link in the email we sent you first.";
  if (/already registered/i.test(message)) return "There is already an account with this email. Sign in instead.";
  if (/not authorized|sending .*email/i.test(message)) return "We can’t send email to that address yet, so the account can’t be finished. You can keep practicing without one, and your work stays on this device.";
  if (/rate limit|too many/i.test(message)) return "Too many tries. Wait a few minutes.";
  if (/fetch|network/i.test(message)) return "No connection. Check your internet and try again.";
  return message;
}

function useAuthForm(action: (data: FormData) => Promise<string | void>) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const problem = await action(data);
      if (problem) setError(plain(problem));
    } catch (err) {
      setError(plain(err instanceof Error ? err.message : "Something went wrong. Try again."));
    }
    setBusy(false);
  }
  return { busy, error: error && <p className="note note-bad" role="alert">{error}</p>, onSubmit };
}

/** Set to "1" once an email provider is connected. Until then, no reset link would arrive. */
const EMAIL_READY = process.env.NEXT_PUBLIC_EMAIL_READY === "1";

const NO_ACCOUNTS = "Accounts aren’t set up on this copy of the site. You can still practice without one.";

export function LoginForm({ confirmed }: { confirmed: boolean }) {
  const router = useRouter();
  const form = useAuthForm(async (data) => {
    const supabase = createClient();
    if (!supabase) return NO_ACCOUNTS;
    const { error } = await supabase.auth.signInWithPassword({ email: String(data.get("email")), password: String(data.get("password")) });
    if (error) return error.message;
    router.push("/dashboard");
    router.refresh();
  });
  return (
    <AuthPage title="Sign in">
      {confirmed && <p className="note mb-5">If you opened a link from an email, your address is confirmed. Sign in to continue.</p>}
      <form onSubmit={form.onSubmit} className="space-y-4">
        <Field id="email" label="Email" type="email" required autoComplete="email" />
        <Field id="password" label="Password" type="password" required autoComplete="current-password" />
        {form.error}
        <button type="submit" className="btn btn-main w-full" disabled={form.busy}>{form.busy ? "Signing in…" : "Sign in"}</button>
      </form>
      <p className="mt-5 flex flex-wrap justify-between gap-x-4 text-[15px]"><Link href="/signup" className="link flex min-h-11 items-center">Create an account</Link><Link href="/reset" className="link flex min-h-11 items-center">Forgot your password?</Link></p>
    </AuthPage>
  );
}

export function SignupForm({ tracks, guest }: { tracks: Array<{ slug: string; name: string }>; guest: CandidateProfile | null }) {
  const router = useRouter();
  const [sentTo, setSentTo] = useState("");
  const form = useAuthForm(async (data) => {
    const supabase = createClient();
    if (!supabase) return NO_ACCOUNTS;
    const email = String(data.get("email"));
    const { data: result, error } = await supabase.auth.signUp({
      email,
      password: String(data.get("password")),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: {
          full_name: String(data.get("name")),
          primary_discipline_slug: String(data.get("field")),
          // Someone who set up as a guest should not be asked again.
          onboarded: guest?.onboarded ?? false,
          start_with: guest?.startWith ?? null,
        },
      },
    });
    if (error) return error.message;
    if (!result.session) return setSentTo(email);
    router.push("/dashboard");
    router.refresh();
  });

  if (sentTo) {
    return (
      <AuthPage title="Check your email" intro={`We sent a link to ${sentTo}. Open it on this device to finish. If it isn’t there in five minutes, look in spam.`}>
        <Link href="/dashboard" className="btn btn-quiet w-full">Keep practicing for now</Link>
      </AuthPage>
    );
  }
  return (
    <AuthPage title="Save your progress" intro="Free. Anything you’ve already done on this device moves to your account.">
      <form onSubmit={form.onSubmit} className="space-y-4">
        <Field id="name" label="Full name" defaultValue={guest && guest.fullName !== "Graduate" ? guest.fullName : ""} required maxLength={100} autoComplete="name" />
        <Field id="email" label="Email" type="email" required autoComplete="email" />
        <Field id="password" label="Password (at least 8 characters)" type="password" required minLength={8} autoComplete="new-password" />
        {!EMAIL_READY && <p className="note">Check your email address, and keep your password somewhere safe. We can’t reset a forgotten one yet.</p>}
        <div><label className="label" htmlFor="field">What did you study?</label>
          <select id="field" name="field" className="field" defaultValue={guest?.primaryDisciplineSlug ?? tracks[0]?.slug}>{tracks.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}</select></div>
        {form.error}
        <button type="submit" className="btn btn-main w-full" disabled={form.busy}>{form.busy ? "Creating…" : "Create my account"}</button>
      </form>
      <p className="mt-5 text-[15px]">Already have one? <Link href="/login" className="link">Sign in</Link></p>
    </AuthPage>
  );
}

export function ResetForm() {
  const [sent, setSent] = useState(false);
  const form = useAuthForm(async (data) => {
    const supabase = createClient();
    if (!supabase) return NO_ACCOUNTS;
    const { error } = await supabase.auth.resetPasswordForEmail(String(data.get("email")), { redirectTo: `${window.location.origin}/auth/callback?next=/reset/new` });
    if (error) return error.message;
    setSent(true);
  });
  if (!EMAIL_READY) {
    return (
      <AuthPage title="We can’t reset passwords yet" intro="This site doesn’t send email yet. Try the passwords your browser has saved. If none work, you can keep practicing without an account.">
        <div className="grid gap-3">
          <Link href="/login" className="btn btn-main">Back to sign in</Link>
          <Link href="/dashboard" className="btn btn-quiet">Practice without an account</Link>
        </div>
      </AuthPage>
    );
  }
  if (sent) return <AuthPage title="Check your email" intro="If there is an account with that address, a link is on its way. Open it on this device."><Link href="/login" className="btn btn-quiet w-full">Back to sign in</Link></AuthPage>;
  return (
    <AuthPage title="Reset your password" intro="We’ll email you a link.">
      <form onSubmit={form.onSubmit} className="space-y-4">
        <Field id="email" label="Email" type="email" required autoComplete="email" />
        {form.error}
        <button type="submit" className="btn btn-main w-full" disabled={form.busy}>{form.busy ? "Sending…" : "Send the link"}</button>
      </form>
    </AuthPage>
  );
}

export function NewPasswordForm() {
  const router = useRouter();
  const form = useAuthForm(async (data) => {
    const supabase = createClient();
    if (!supabase) return NO_ACCOUNTS;
    const { error } = await supabase.auth.updateUser({ password: String(data.get("password")) });
    if (error) return /session/i.test(error.message) ? "This link has expired. Ask for a new one." : error.message;
    router.push("/dashboard");
    router.refresh();
  });
  return (
    <AuthPage title="Choose a new password">
      <form onSubmit={form.onSubmit} className="space-y-4">
        <Field id="password" label="New password (at least 8 characters)" type="password" required minLength={8} autoComplete="new-password" />
        {form.error}
        <button type="submit" className="btn btn-main w-full" disabled={form.busy}>{form.busy ? "Saving…" : "Save password"}</button>
      </form>
    </AuthPage>
  );
}
