import { NextRequest, NextResponse } from "next/server";
import { getProgrammes } from "@/lib/data/repository";

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const programmes = await getProgrammes({
    query: params.get("q") ?? undefined,
    sector: params.get("sector") ?? undefined,
    discipline: params.get("discipline") ?? undefined,
    aiPolicy: params.get("aiPolicy") ?? undefined,
    flagshipOnly: params.get("flagship") === "true",
  });

  return NextResponse.json({
    count: programmes.length,
    programmes,
  });
}
