import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  getAuthenticatedSupabaseUser,
  GUEST_COOKIE_OPTIONS,
  PRACTICE_COOKIE,
  readPreviewCookie,
} from "@/lib/data/store";
import { isPracticeItem } from "@/lib/practice/items";
import { PRACTICE_KINDS, type PracticeMap, type PracticeResult } from "@/lib/practice/types";

const Schema = z
  .object({
    kind: z.enum(PRACTICE_KINDS),
    id: z.string().max(40),
    result: z.union([z.literal(0), z.literal(1), z.literal(2)]),
  })
  .refine((v) => isPracticeItem(v.kind, v.id));

export async function POST(req: NextRequest) {
  const parsed = Schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Unknown practice item" }, { status: 400 });
  }
  const { kind, id, result } = parsed.data;

  const auth = await getAuthenticatedSupabaseUser();
  if (auth) {
    const { error } = await auth.supabase.from("practice_progress").upsert(
      { user_id: auth.user.id, kind, item_key: id, result, practised_at: new Date().toISOString() },
      { onConflict: "user_id,kind,item_key" }
    );
    if (!error) return NextResponse.json({ ok: true });
    // The table arrives with migration 005. Until then, fall through and keep it on this device.
    console.error("practice: not saved to the account", error.message);
  }

  const map = await readPreviewCookie<PracticeMap>(PRACTICE_COOKIE, {});
  map[kind] = { ...map[kind], [id]: result as PracticeResult };
  const res = NextResponse.json({ ok: true });
  res.cookies.set(PRACTICE_COOKIE, JSON.stringify(map), GUEST_COOKIE_OPTIONS);
  return res;
}
