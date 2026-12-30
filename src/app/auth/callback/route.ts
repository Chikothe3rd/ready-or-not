import { NextResponse } from "next/server";
import { safeNextPath } from "@/lib/safe-path";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const supabase = await createServerSupabaseClient();

  if (code && supabase) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(safeNextPath(url.searchParams.get("next")), url.origin));
    }
  }
  return NextResponse.redirect(new URL("/login?confirmed=1", url.origin));
}
