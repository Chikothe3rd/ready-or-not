import React from "react";
import { SignupForm } from "@/components/auth-forms";
import { getDisciplineTracks } from "@/lib/data/repository";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default async function SignupPage() {
  const tracks = await getDisciplineTracks();
  return <SignupForm supabaseEnabled={isSupabaseConfigured()} tracks={tracks} />;
}
