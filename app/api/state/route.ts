import { NextResponse } from "next/server";
import { getPublicState } from "@/lib/state";

export const dynamic = "force-dynamic";

export async function GET() {
  const state = await getPublicState();
  return NextResponse.json(state, { headers: { "Cache-Control": "no-store" } });
}
