import { createHash, timingSafeEqual } from "node:crypto";
import { aiSaysSameVenue } from "./ai";
import { isDuplicate } from "./duplicates";
import { geocode } from "./geocode";
import { nameKey, parseStreet, streetKey } from "./normalize";
import { PARTICIPANTS, findParticipant } from "./participants";
import { buildStops } from "./route";
import { BusyError, getStore, withLock } from "./store";
import type { AppState, Entry, PublicState, RegisterError } from "./types";

const STATE_KEY = "sunkhak:state:v1";
const MAX_CODE_ATTEMPTS = 8;
const ATTEMPT_WINDOW_SECONDS = 10 * 60;

function emptyState(): AppState {
  return { phase: "open", entries: {}, codes: {}, revealedAt: null };
}

async function readState(): Promise<AppState> {
  return (await getStore().get<AppState>(STATE_KEY)) ?? emptyState();
}

async function writeState(state: AppState): Promise<void> {
  await getStore().set(STATE_KEY, state);
}

function hashCode(participantId: string, code: string): string {
  return createHash("sha256").update(`sunkhak:${participantId}:${code}`).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

/** The only shape that ever reaches a browser. Bars are included strictly after the reveal. */
export function toPublic(state: AppState): PublicState {
  const participants = PARTICIPANTS.map((p) => ({ ...p, registered: Boolean(state.entries[p.id]) }));
  const base: PublicState = {
    phase: state.phase,
    participants,
    registeredCount: participants.filter((p) => p.registered).length,
  };
  if (state.phase !== "revealed") return base;
  return { ...base, ...buildStops(Object.values(state.entries)) };
}

export async function getPublicState(): Promise<PublicState> {
  return toPublic(await readState());
}

export type RegisterInput = { participantId: unknown; code: unknown; name: unknown; address: unknown };
export type RegisterResult =
  | { ok: true; changed: boolean; bar: { name: string; address: string } }
  | { ok: false; error: RegisterError };

export async function register(input: RegisterInput): Promise<RegisterResult> {
  const participant = findParticipant(input.participantId);
  const code = typeof input.code === "string" ? input.code.trim() : "";
  const name = typeof input.name === "string" ? input.name.trim().replace(/\s+/g, " ") : "";
  const address = typeof input.address === "string" ? input.address.trim().replace(/\s+/g, " ") : "";
  if (!participant || !/^\d{4}$/.test(code) || name.length < 2 || name.length > 80 || address.length < 3 || address.length > 140) {
    return { ok: false, error: "invalid" };
  }
  const store = getStore();
  const codeHash = hashCode(participant.id, code);
  const attemptsKey = `sunkhak:attempts:${participant.id}`;

  // Cheap checks before the slow geocoding call.
  const before = await readState();
  if (before.phase !== "open") return { ok: false, error: "locked" };
  const knownHash = before.codes[participant.id];
  if (knownHash) {
    // Once the limit is hit even the right code has to wait, otherwise 10 000 guesses is a short job.
    if (((await store.get<number>(attemptsKey)) ?? 0) >= MAX_CODE_ATTEMPTS) return { ok: false, error: "too_many_attempts" };
    if (!safeEqual(knownHash, codeHash)) {
      await store.incr(attemptsKey, ATTEMPT_WINDOW_SECONDS);
      return { ok: false, error: "wrong_code" };
    }
  }

  // Geocode outside the lock: it is slow and needs no shared state.
  const geo = await geocode(address);
  if (!geo.ok) return { ok: false, error: geo.reason };
  const hit = geo.hit;
  const typed = parseStreet(address);
  const candidate: Entry = {
    participantId: participant.id,
    name,
    addressInput: address,
    addressDisplay: hit.display || address,
    lat: hit.lat,
    lon: hit.lon,
    osmId: hit.osmId,
    precise: hit.precise,
    streetKey:
      hit.road && hit.houseNumber
        ? streetKey(hit.road, hit.houseNumber)
        : typed
          ? streetKey(typed.street, typed.number)
          : null,
    nameKey: nameKey(name),
    updatedAt: Date.now(),
  };

  try {
    // Check-and-insert is atomic: only one request at a time gets past this line.
    return await withLock(async (): Promise<RegisterResult> => {
      const state = await readState();
      if (state.phase !== "open") return { ok: false, error: "locked" };
      const current = state.codes[participant.id];
      if (current && !safeEqual(current, codeHash)) return { ok: false, error: "wrong_code" };

      const others = Object.values(state.entries).filter((e) => e.participantId !== participant.id);
      if (isDuplicate(candidate, others)) return { ok: false, error: "taken" };
      const ai = await aiSaysSameVenue(
        { name: candidate.name, address: candidate.addressDisplay },
        others.map((o) => ({ name: o.name, address: o.addressDisplay })),
      );
      if (ai === true) return { ok: false, error: "taken" };

      const changed = Boolean(state.entries[participant.id]);
      state.entries[participant.id] = candidate;
      state.codes[participant.id] = codeHash;
      await writeState(state);
      return { ok: true, changed, bar: { name: candidate.name, address: candidate.addressDisplay } };
    });
  } catch (err) {
    if (err instanceof BusyError) return { ok: false, error: "busy" };
    throw err;
  }
}

/* ---------- Admin ---------- */

export function checkPin(pin: unknown): "ok" | "wrong" | "unset" {
  const expected = process.env.ADMIN_PIN;
  if (!expected) return "unset";
  if (typeof pin !== "string") return "wrong";
  return safeEqual(createHash("sha256").update(pin).digest("hex"), createHash("sha256").update(expected).digest("hex"))
    ? "ok"
    : "wrong";
}

export type AdminAction = "status" | "reveal" | "reopen" | "reset" | "clear";

export async function adminAction(action: AdminAction, participantId?: unknown): Promise<PublicState> {
  if (action === "status") return getPublicState();
  return withLock(async () => {
    const state = action === "reset" ? emptyState() : await readState();
    if (action === "reveal") {
      state.phase = "revealed";
      state.revealedAt = Date.now();
    } else if (action === "reopen") {
      state.phase = "open";
      state.revealedAt = null;
    } else if (action === "clear") {
      const p = findParticipant(participantId);
      if (p) {
        delete state.entries[p.id];
        delete state.codes[p.id];
        await getStore().del(`sunkhak:attempts:${p.id}`);
      }
    }
    await writeState(state);
    return toPublic(state);
  });
}

const PIN_ATTEMPTS_KEY = "sunkhak:pin-attempts";

/** Slows down PIN guessing: after 10 misses the door stays shut for five minutes, right PIN or not. */
export async function pinLocked(): Promise<boolean> {
  return ((await getStore().get<number>(PIN_ATTEMPTS_KEY)) ?? 0) >= 10;
}
export async function pinMiss(): Promise<void> {
  await getStore().incr(PIN_ATTEMPTS_KEY, 5 * 60);
}
