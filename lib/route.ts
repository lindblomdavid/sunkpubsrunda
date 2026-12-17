import type { Entry, PublicStop } from "./types";
import { haversineMeters } from "./normalize";
import { findParticipant } from "./participants";

// Stora Torget. The crawl starts furthest out and works its way in to the centre.
const CENTRE = { lat: 59.6099, lon: 16.5448 };
// Streets aren't straight lines; pad the bee-line a little.
const WALK_FACTOR = 1.3;

export function mapsSearchUrl(name: string, address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, ${address}`)}`;
}

/** Nearest-neighbour order starting from the stop furthest from the centre. */
export function walkingOrder(entries: Entry[]): Entry[] {
  if (entries.length <= 1) return [...entries];
  const left = [...entries].sort((a, b) => a.participantId.localeCompare(b.participantId));
  let currentIdx = 0;
  let far = -1;
  left.forEach((e, i) => {
    const d = haversineMeters(e, CENTRE);
    if (d > far) {
      far = d;
      currentIdx = i;
    }
  });
  const order: Entry[] = left.splice(currentIdx, 1);
  while (left.length) {
    const here = order[order.length - 1];
    let best = 0;
    let bestD = Infinity;
    left.forEach((e, i) => {
      const d = haversineMeters(here, e);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    order.push(...left.splice(best, 1));
  }
  return order;
}

export function buildStops(entries: Entry[]): { stops: PublicStop[]; routeUrl: string | null } {
  const ordered = walkingOrder(entries);
  const stops = ordered.map((e, i): PublicStop => {
    const p = findParticipant(e.participantId);
    const next = ordered[i + 1];
    return {
      order: i + 1,
      participantId: e.participantId,
      participantName: p?.name ?? e.participantId,
      ticker: p?.ticker ?? "???",
      name: e.name,
      address: e.addressDisplay,
      lat: e.lat,
      lon: e.lon,
      mapsUrl: mapsSearchUrl(e.name, e.addressDisplay),
      metersToNext: next ? Math.round((haversineMeters(e, next) * WALK_FACTOR) / 10) * 10 : null,
    };
  });
  let routeUrl: string | null = null;
  if (ordered.length >= 2) {
    const pt = (e: Entry) => `${e.lat},${e.lon}`;
    const u = new URL("https://www.google.com/maps/dir/");
    u.searchParams.set("api", "1");
    u.searchParams.set("travelmode", "walking");
    u.searchParams.set("origin", pt(ordered[0]));
    u.searchParams.set("destination", pt(ordered[ordered.length - 1]));
    const mid = ordered.slice(1, -1).map(pt);
    if (mid.length) u.searchParams.set("waypoints", mid.join("|"));
    routeUrl = u.toString();
  }
  return { stops, routeUrl };
}
