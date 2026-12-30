import { NextResponse } from "next/server";
import { ASSESSMENT_BANKS } from "@/lib/data/assessment-banks";
import {
  getAuthenticatedSupabaseUser,
  PLANS_COOKIE,
  PRACTICE_COOKIE,
  PREVIEW_ATTEMPTS_COOKIE,
  readPreviewCookie,
  type ApplicationPlan,
  type GuestAttempt,
} from "@/lib/data/store";
import { isPracticeItem } from "@/lib/practice/items";
import { PRACTICE_KINDS, type PracticeMap } from "@/lib/practice/types";
import { PREVIEW_PROFILE_COOKIE, PREVIEW_PROGRESS_COOKIE } from "@/lib/supabase/config";
import type { LessonProgressMap } from "@/lib/types";

/** Moves guest work into the account, then forgets the guest copy. Existing account data wins. */
export async function POST() {
  const auth = await getAuthenticatedSupabaseUser();
  if (!auth) return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  const { supabase, user } = auth;

  const [practice, plans, attempts, lessons] = await Promise.all([
    readPreviewCookie<PracticeMap>(PRACTICE_COOKIE, {}),
    readPreviewCookie<ApplicationPlan[]>(PLANS_COOKIE, []),
    readPreviewCookie<GuestAttempt[]>(PREVIEW_ATTEMPTS_COOKIE, []),
    readPreviewCookie<LessonProgressMap>(PREVIEW_PROGRESS_COOKIE, {}),
  ]);
  const failed = new Set<string>();
  const check = (cookie: string, error: unknown) => {
    if (!error) return;
    failed.add(cookie);
    console.error(`claim: ${cookie} was not moved`, error);
  };

  const practiceRows = PRACTICE_KINDS.flatMap((kind) =>
    Object.entries(practice[kind] ?? {})
      .filter(([id]) => isPracticeItem(kind, id))
      .map(([item_key, result]) => ({ user_id: user.id, kind, item_key, result }))
  );
  if (practiceRows.length) {
    const { error } = await supabase.from("practice_progress").upsert(practiceRows, { onConflict: "user_id,kind,item_key", ignoreDuplicates: true });
    check(PRACTICE_COOKIE, error);
  }

  if (plans.length) {
    const { data } = await supabase.from("programmes").select("id, slug, ai_writing_policy").in("slug", plans.map((p) => p.programmeSlug));
    const rows = plans.flatMap((p) => {
      const row = data?.find((d) => d.slug === p.programmeSlug);
      return row
        ? [{ user_id: user.id, programme_id: row.id, ai_policy_snapshot: row.ai_writing_policy, closes_on: p.closesOn, interview_on: p.interviewOn, submitted: p.submitted, ticked: p.ticked, is_tracked: true }]
        : [];
    });
    const { error } = await supabase.from("application_workspaces").upsert(rows, { onConflict: "user_id,programme_id", ignoreDuplicates: true });
    check(PLANS_COOKIE, error);
  }

  const known = attempts.filter((a) => ASSESSMENT_BANKS.some((b) => b.slug === a.b));
  if (known.length) {
    const { data } = await supabase.from("assessment_banks").select("id, slug");
    const rows = known.flatMap((a) => {
      const bank = data?.find((d) => d.slug === a.b);
      return bank
        ? [{ user_id: user.id, bank_id: bank.id, status: "submitted", started_at: a.t, expires_at: a.t, submitted_at: a.t, accuracy_pct: a.p, avg_seconds_per_item: a.s }]
        : [];
    });
    const { error } = await supabase.from("assessment_attempts").insert(rows);
    check(PREVIEW_ATTEMPTS_COOKIE, error);
  }

  const finished = Object.entries(lessons).filter(([, l]) => l.completed);
  if (finished.length) {
    const { data } = await supabase.from("learning_lessons").select("id, slug").in("slug", finished.map(([slug]) => slug));
    const { error } = await supabase.from("learning_progress").upsert(
      (data ?? []).map((l) => ({ user_id: user.id, lesson_id: l.id, status: "completed", check_passed: true, completed_at: lessons[l.slug as string].completedAt })),
      { onConflict: "user_id,lesson_id", ignoreDuplicates: true }
    );
    check(PREVIEW_PROGRESS_COOKIE, error);
  }

  const res = NextResponse.json({ ok: failed.size === 0 });
  for (const name of [PRACTICE_COOKIE, PLANS_COOKIE, PREVIEW_ATTEMPTS_COOKIE, PREVIEW_PROGRESS_COOKIE, PREVIEW_PROFILE_COOKIE]) {
    // What could not be moved stays here for the next visit.
    if (!failed.has(name)) res.cookies.delete(name);
  }
  return res;
}
