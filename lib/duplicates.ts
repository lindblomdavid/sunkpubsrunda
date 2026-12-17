import type { Entry } from "./types";
import { haversineMeters, namesMatch } from "./normalize";

export const DUPLICATE_RADIUS_METERS = 40;

type Candidate = Pick<Entry, "lat" | "lon" | "osmId" | "precise" | "streetKey" | "nameKey">;

/** Deterministic rules. `others` must already exclude the participant's own entry. */
export function isDuplicate(candidate: Candidate, others: Entry[]): boolean {
  return others.some((o) => {
    // Same OSM object – only meaningful when both hits are a venue/house, not a whole street.
    if (candidate.precise && o.precise && candidate.osmId === o.osmId) return true;
    if (candidate.streetKey && o.streetKey && candidate.streetKey === o.streetKey) return true;
    if (candidate.precise && o.precise && haversineMeters(candidate, o) <= DUPLICATE_RADIUS_METERS) return true;
    return namesMatch(candidate.nameKey, o.nameKey);
  });
}
