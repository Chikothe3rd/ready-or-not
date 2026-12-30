import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getProgrammeBySlug } from "@/lib/data/repository";
import {
  fitCookie,
  getApplicationPlans,
  getAuthenticatedSupabaseUser,
  GUEST_COOKIE_OPTIONS,
  PLANS_COOKIE,
  type ApplicationPlan,
} from "@/lib/data/store";

const day = z.iso.date().nullable();
const Schema = z.object({
  programmeSlug: z.string().min(2).max(80),
  closesOn: day.optional(),
  interviewOn: day.optional(),
  submitted: z.boolean().optional(),
  ticked: z.array(z.string().max(40)).max(20).optional(),
  remove: z.boolean().optional(),
});

export async function GET() {
  return NextResponse.json({ plans: await getApplicationPlans() });
}

export async function POST(req: NextRequest) {
  const parsed = Schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Check the date and try again." }, { status: 400 });
  }
  const { programmeSlug, remove, ...changes } = parsed.data;
  const programme = await getProgrammeBySlug(programmeSlug);
  if (!programme) {
    return NextResponse.json({ error: "Programme not found" }, { status: 404 });
  }

  const plans = await getApplicationPlans();
  const plan: ApplicationPlan = {
    ...(plans.find((p) => p.programmeSlug === programmeSlug) ?? {
      programmeSlug,
      closesOn: programme.closesAt,
      interviewOn: null,
      submitted: false,
      ticked: [],
    }),
    ...changes,
  };

  const auth = await getAuthenticatedSupabaseUser();
  if (auth) {
    const { data: row } = await auth.supabase.from("programmes").select("id").eq("slug", programmeSlug).single();
    const { error } = row
      ? await auth.supabase.from("application_workspaces").upsert(
          {
            user_id: auth.user.id,
            programme_id: row.id,
            ai_policy_snapshot: programme.aiWritingPolicy,
            closes_on: plan.closesOn,
            interview_on: plan.interviewOn,
            submitted: plan.submitted,
            ticked: plan.ticked,
            // Saved drafts belong to this row, so stop following it without deleting them.
            is_tracked: !remove,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id,programme_id" }
        )
      : { error: true };
    if (!error) return NextResponse.json({ ok: true, plan });
    // The columns arrive with migration 005. Until then, fall through and keep it on this device.
    console.error("plan: not saved to the account", error);
  }

  const others = plans.filter((p) => p.programmeSlug !== programmeSlug);
  const res = NextResponse.json({ ok: true, plan });
  res.cookies.set(PLANS_COOKIE, fitCookie(remove ? others : [plan, ...others]), GUEST_COOKIE_OPTIONS);
  return res;
}
