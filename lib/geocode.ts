import { fold, parseStreet, streetKey } from "./normalize";

export type GeoHit = {
  lat: number;
  lon: number;
  osmId: string;
  /** True when the hit is a house/venue, false when only the street was found. */
  precise: boolean;
  road: string | null;
  houseNumber: string | null;
  display: string;
};

export type GeoResult =
  | { ok: true; hit: GeoHit }
  | { ok: false; reason: "outside" | "not_found" | "geocoder_down" };

type NominatimAddress = Record<string, string | undefined>;
type NominatimRow = {
  lat: string;
  lon: string;
  osm_type?: string;
  osm_id?: number;
  category?: string;
  class?: string;
  type?: string;
  address?: NominatimAddress;
};

/** Localities inside Västerås kommun, used only when the geocoder leaves out the municipality. */
const KOMMUN_LOCALITIES = new Set(
  [
    "västerås",
    "skultuna",
    "tillberga",
    "barkarö",
    "dingtuna",
    "irsta",
    "hökåsen",
    "önsta-gryta",
    "enhagen-ekbacken",
    "tidö-lindö",
    "tortuna",
    "munga",
    "kärsta",
    "gångholmen",
    "lospånga",
    "kvicksund",
  ].map(fold),
);

export function isInVasterasKommun(a: NominatimAddress | undefined): boolean {
  if (!a) return false;
  if (a.country_code && a.country_code.toLowerCase() !== "se") return false;
  const municipality = a.municipality ? fold(a.municipality) : "";
  // When the municipality is stated it is decisive, either way.
  if (municipality) return /\bvasteras\b/.test(municipality);
  const county = fold(a.county ?? a.state ?? "");
  if (county && !county.includes("vastmanland") && !/\bvasteras\b/.test(county)) return false;
  return [a.city, a.town, a.village, a.suburb, a.hamlet, a.city_district]
    .filter((v): v is string => Boolean(v))
    .some((v) => KOMMUN_LOCALITIES.has(fold(v)));
}

function toHit(row: NominatimRow): GeoHit {
  const a = row.address ?? {};
  const road = a.road ?? a.pedestrian ?? a.footway ?? a.square ?? null;
  const houseNumber = a.house_number ?? null;
  const locality = a.city ?? a.town ?? a.village ?? a.suburb ?? "Västerås";
  const street = [road, houseNumber].filter(Boolean).join(" ");
  const kind = row.category ?? row.class ?? "";
  return {
    lat: Number(row.lat),
    lon: Number(row.lon),
    osmId: `${row.osm_type ?? "x"}/${row.osm_id ?? `${row.lat},${row.lon}`}`,
    precise: kind !== "highway" && kind !== "place" && kind !== "boundary",
    road,
    houseNumber,
    display: [street, locality].filter(Boolean).join(", "),
  };
}

// Roughly Västerås kommun: west,north,east,south.
const VIEWBOX = "16.15,59.86,16.98,59.40";

async function nominatim(query: string, bounded: boolean): Promise<NominatimRow[]> {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", query);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("countrycodes", "se");
  url.searchParams.set("limit", "5");
  url.searchParams.set("accept-language", "sv");
  if (bounded) {
    url.searchParams.set("viewbox", VIEWBOX);
    url.searchParams.set("bounded", "1");
  }
  const res = await fetch(url, {
    headers: { "User-Agent": "sunkhak-app/1.0", Accept: "application/json" },
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`nominatim ${res.status}`);
  const data = (await res.json()) as unknown;
  if (!Array.isArray(data)) throw new Error("nominatim: unexpected body");
  return data as NominatimRow[];
}

async function geocodeNominatim(address: string): Promise<GeoResult> {
  try {
    // 1) Look inside the kommun first so "Stora Gatan 1" needs no city.
    const local = await nominatim(address, true);
    const inside = local.find((r) => isInVasterasKommun(r.address));
    if (inside) return { ok: true, hit: toHit(inside) };
    // 2) Nothing local: ask without the box to tell "outside" from "no such address".
    const anywhere = await nominatim(address, false);
    const late = anywhere.find((r) => isInVasterasKommun(r.address));
    if (late) return { ok: true, hit: toHit(late) };
    return { ok: false, reason: anywhere.length || local.length ? "outside" : "not_found" };
  } catch (err) {
    console.error("[sunkhak] geokodning misslyckades:", (err as Error).message);
    return { ok: false, reason: "geocoder_down" };
  }
}

/* ---------- Dev/test mock (GEOCODER=mock). Never used unless explicitly enabled. ---------- */

type MockRow = { road: string; number: string; locality: string; municipality: string; lat: number; lon: number; osm: number };

const MOCK_TABLE: MockRow[] = [
  { road: "Stora Gatan", number: "1", locality: "Västerås", municipality: "Västerås kommun", lat: 59.6102, lon: 16.5441, osm: 1001 },
  // ~25 m from Stora Gatan 1: exercises the distance rule.
  { road: "Stora Gatan", number: "3", locality: "Västerås", municipality: "Västerås kommun", lat: 59.61035, lon: 16.5444, osm: 1002 },
  { road: "Stora Gatan", number: "40", locality: "Västerås", municipality: "Västerås kommun", lat: 59.6113, lon: 16.5512, osm: 1003 },
  { road: "Vasagatan", number: "12", locality: "Västerås", municipality: "Västerås kommun", lat: 59.6121, lon: 16.5459, osm: 1004 },
  { road: "Kopparbergsvägen", number: "10", locality: "Västerås", municipality: "Västerås kommun", lat: 59.6149, lon: 16.5437, osm: 1005 },
  { road: "Sigurdsgatan", number: "9", locality: "Västerås", municipality: "Västerås kommun", lat: 59.6068, lon: 16.5292, osm: 1006 },
  { road: "Pilgatan", number: "33", locality: "Västerås", municipality: "Västerås kommun", lat: 59.6039, lon: 16.5586, osm: 1007 },
  { road: "Kungsgatan", number: "2", locality: "Västerås", municipality: "Västerås kommun", lat: 59.6088, lon: 16.5473, osm: 1008 },
  { road: "Bruksgatan", number: "8", locality: "Skultuna", municipality: "Västerås kommun", lat: 59.7169, lon: 16.4302, osm: 1009 },
  { road: "Tillbergavägen", number: "2", locality: "Tillberga", municipality: "Västerås kommun", lat: 59.6831, lon: 16.6276, osm: 1010 },
  { road: "Götgatan", number: "10", locality: "Stockholm", municipality: "Stockholms kommun", lat: 59.3176, lon: 18.0719, osm: 2001 },
  { road: "Drottninggatan", number: "5", locality: "Stockholm", municipality: "Stockholms kommun", lat: 59.3299, lon: 18.0652, osm: 2002 },
];

function geocodeMock(address: string): GeoResult {
  if (/n[äa]tverksfel/i.test(address)) return { ok: false, reason: "geocoder_down" };
  const parsed = parseStreet(address);
  if (!parsed) return { ok: false, reason: "not_found" };
  const key = streetKey(parsed.street, parsed.number);
  const rows = MOCK_TABLE.filter((r) => streetKey(r.road, r.number) === key);
  if (!rows.length) return { ok: false, reason: "not_found" };
  const row = rows.find((r) => isInVasterasKommun({ municipality: r.municipality, country_code: "se" }));
  if (!row) return { ok: false, reason: "outside" };
  return {
    ok: true,
    hit: {
      lat: row.lat,
      lon: row.lon,
      osmId: `node/${row.osm}`,
      precise: true,
      road: row.road,
      houseNumber: row.number,
      display: `${row.road} ${row.number}, ${row.locality}`,
    },
  };
}

let warnedMock = false;

export async function geocode(address: string): Promise<GeoResult> {
  if (process.env.GEOCODER === "mock") {
    if (!warnedMock) {
      console.warn("[sunkhak] VARNING: GEOCODER=mock – riktiga adresser slås inte upp. Endast för lokal test.");
      warnedMock = true;
    }
    return geocodeMock(address);
  }
  return geocodeNominatim(address);
}
