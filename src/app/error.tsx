"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-lg px-4 py-24">
      <h1 className="text-[32px] font-bold tracking-tight">This page didn’t load</h1>
      <p className="mt-2 text-muted">Your saved work is safe. Check your connection, then try again.</p>
      <button type="button" className="btn btn-main mt-6" onClick={reset}>Try again</button>
    </main>
  );
}
