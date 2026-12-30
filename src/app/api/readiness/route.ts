import { NextResponse } from "next/server";
import { getReadiness } from "@/lib/data/store";

export async function GET() {
  return NextResponse.json(await getReadiness());
}
