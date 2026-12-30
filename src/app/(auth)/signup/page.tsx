import type { Metadata } from "next";
import { SignupForm } from "@/components/auth-forms";
import { getCurrentCandidateProfile, getDisciplineTracks } from "@/lib/data/repository";

export const metadata: Metadata = { title: "Create an account" };

export default async function SignupPage() {
  const [tracks, profile] = await Promise.all([getDisciplineTracks(), getCurrentCandidateProfile()]);
  return <SignupForm tracks={tracks.map((t) => ({ slug: t.slug, name: t.name }))} guest={profile?.authMode === "preview" ? profile : null} />;
}
