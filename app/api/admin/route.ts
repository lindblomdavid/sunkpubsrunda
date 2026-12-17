import { NextResponse } from "next/server";
import { adminAction, checkPin, pinLocked, pinMiss, type AdminAction } from "@/lib/state";

export const dynamic = "force-dynamic";

const ACTIONS: AdminAction[] = ["status", "reveal", "reopen", "reset", "clear"];

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  const pin = checkPin(body?.pin);
  if (pin === "unset") return NextResponse.json({ ok: false, error: "pin_unset" }, { status: 503 });
  if (await pinLocked()) return NextResponse.json({ ok: false, error: "too_many_attempts" }, { status: 429 });
  if (pin === "wrong") {
    await pinMiss();
    return NextResponse.json({ ok: false, error: "wrong_pin" }, { status: 403 });
  }
  const action = body?.action as AdminAction;
  if (!ACTIONS.includes(action)) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  const state = await adminAction(action, body?.participantId);
  return NextResponse.json({ ok: true, state }, { headers: { "Cache-Control": "no-store" } });
}
