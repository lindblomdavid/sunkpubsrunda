import { NextResponse } from "next/server";
import { register } from "@/lib/state";
import type { RegisterError } from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const STATUS: Record<RegisterError, number> = {
  invalid: 400,
  locked: 423,
  wrong_code: 403,
  too_many_attempts: 429,
  taken: 409,
  outside: 422,
  not_found: 422,
  geocoder_down: 503,
  busy: 503,
};

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  const result = await register({
    participantId: body?.participantId,
    code: body?.code,
    name: body?.name,
    address: body?.address,
  });
  // On failure the client gets an error code and nothing else: never who, never which bar.
  return NextResponse.json(result, {
    status: result.ok ? 200 : STATUS[result.error],
    headers: { "Cache-Control": "no-store" },
  });
}
