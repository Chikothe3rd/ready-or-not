import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-lg px-4 py-24">
      <h1 className="text-[32px] font-bold tracking-tight">This page doesn’t exist</h1>
      <p className="mt-2 text-muted">The link may be old, or the job may have been removed.</p>
      <Link href="/opportunities" className="btn btn-main mt-6">See the jobs</Link>
    </main>
  );
}
