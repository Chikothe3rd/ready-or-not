import React from "react";
import { LoginForm } from "@/components/auth-forms";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function LoginPage() {
  return <LoginForm supabaseEnabled={isSupabaseConfigured()} />;
}
