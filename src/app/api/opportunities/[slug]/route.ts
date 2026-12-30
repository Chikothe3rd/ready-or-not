import { NextResponse } from "next/server";
import { getProgrammeBySlug } from "@/lib/data/repository";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const programme = await getProgrammeBySlug(slug);
  if (!programme) {
    return NextResponse.json({ error: "Programme not found" }, { status: 404 });
  }
  return NextResponse.json({ programme });
}
