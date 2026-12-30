import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  isSupabaseConfigured,
  PREVIEW_PROGRESS_COOKIE,
} from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { LessonProgressMap } from "@/lib/types";

const ProgressSchema = z.object({
  lessonSlug: z.string().min(2).max(120),
  checkPassed: z.boolean(),
});

export async function POST(req: NextRequest) {
  const raw = await req.json().catch(() => null);
  const parsed = ProgressSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid progress payload" },
      { status: 400 }
    );
  }

  const { lessonSlug, checkPassed } = parsed.data;
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data: lesson } = await supabase
          .from("learning_lessons")
          .select("id")
          .eq("slug", lessonSlug)
          .single();

        if (lesson) {
          const { data: before } = await supabase
            .from("learning_progress")
            .select("status")
            .eq("user_id", user.id)
            .eq("lesson_id", lesson.id)
            .maybeSingle();
          // A wrong answer on a second visit does not undo a finished lesson.
          if (before?.status === "completed" && !checkPassed) {
            return NextResponse.json({ ok: true, mode: "supabase", lessonSlug, checkPassed });
          }
          await supabase.from("learning_progress").upsert(
            {
              user_id: user.id,
              lesson_id: lesson.id,
              status: checkPassed ? "completed" : "started",
              check_passed: checkPassed,
              completed_at: checkPassed ? now : null,
              updated_at: now,
            },
            { onConflict: "user_id,lesson_id" }
          );
          return NextResponse.json({
            ok: true,
            mode: "supabase",
            lessonSlug,
            checkPassed,
          });
        }
      }
    }
  }

  const cookieStore = await cookies();
  const existingRaw = cookieStore.get(PREVIEW_PROGRESS_COOKIE)?.value;
  let progress: LessonProgressMap = {};
  if (existingRaw) {
    try {
      progress = JSON.parse(existingRaw) as LessonProgressMap;
    } catch {
      progress = {};
    }
  }

  progress[lessonSlug] = {
    completed: checkPassed || Boolean(progress[lessonSlug]?.completed),
    checkPassed,
    completedAt: now,
  };

  const res = NextResponse.json({
    ok: true,
    mode: "preview",
    lessonSlug,
    checkPassed,
    progress,
  });

  res.cookies.set(PREVIEW_PROGRESS_COOKIE, JSON.stringify(progress), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return res;
}
