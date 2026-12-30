import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPortalClient } from "@/components/admin-portal-client";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { getCurrentCandidateProfile } from "@/lib/data/repository";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default async function AdminPage() {
  const profile = await getCurrentCandidateProfile();
  if (profile?.role !== "admin") notFound();
  return (
    <AppShell profile={profile}>
      <PageHeader title="Admin">Set whether each job is open and whether AI is allowed. Every change is logged.</PageHeader>
      <AdminPortalClient />
    </AppShell>
  );
}
