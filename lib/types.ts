export type Phase = "open" | "revealed";

/** One registered bar. Server-side only until the reveal. */
export type Entry = {
  participantId: string;
  name: string;
  /** Address as the participant typed it. */
  addressInput: string;
  /** Tidy address from the geocoder, shown after the reveal. */
  addressDisplay: string;
  lat: number;
  lon: number;
  osmId: string;
  /** False when the geocoder only found the street, not the house number. */
  precise: boolean;
  /** Normalized "street|number", or null if no number could be read. */
  streetKey: string | null;
  nameKey: string;
  updatedAt: number;
};

export type AppState = {
  phase: Phase;
  entries: Record<string, Entry>;
  /** participantId -> salted hash of the personal 4-digit code. */
  codes: Record<string, string>;
  revealedAt: number | null;
};

/** What the client is allowed to see. */
export type PublicParticipant = { id: string; name: string; ticker: string; registered: boolean };

export type PublicStop = {
  order: number;
  participantId: string;
  participantName: string;
  ticker: string;
  name: string;
  address: string;
  lat: number;
  lon: number;
  mapsUrl: string;
  /** Rough walking distance in metres to the next stop, null for the last one. */
  metersToNext: number | null;
};

export type PublicState = {
  phase: Phase;
  participants: PublicParticipant[];
  registeredCount: number;
  /** Present only after the reveal. */
  stops?: PublicStop[];
  routeUrl?: string | null;
};

export type RegisterError =
  | "invalid"
  | "locked"
  | "wrong_code"
  | "too_many_attempts"
  | "taken"
  | "outside"
  | "not_found"
  | "geocoder_down"
  | "busy";
