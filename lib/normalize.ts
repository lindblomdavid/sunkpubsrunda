/** Lowercase, strip diacritics (å→a, ö→o, é→e) and collapse everything that isn't a letter or digit. */
export function fold(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const NAME_STOPWORDS = new Set([
  "pub",
  "puben",
  "bar",
  "baren",
  "krog",
  "krogen",
  "the",
  "restaurang",
  "restaurangen",
  "och",
  "and",
  "i",
  "vasteras",
  "ab",
]);

/** "The Bishop's Arms Pub" and "bishops arms" both become "bishopsarms". */
export function nameKey(name: string): string {
  const folded = fold(name.replace(/['’`´]/g, ""));
  const tokens = folded.split(" ").filter(Boolean);
  const kept = tokens.filter((t) => !NAME_STOPWORDS.has(t));
  return (kept.length ? kept : tokens).join("");
}

function editDistanceAtMostOne(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else {
      i++;
      j++;
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

export function namesMatch(a: string, b: string): boolean {
  if (!a || !b) return false;
  if (a === b) return true;
  // One typo is forgiven on names long enough that it can't be a different place.
  return Math.min(a.length, b.length) >= 6 && editDistanceAtMostOne(a, b);
}

/** Pulls "Stora Gatan 12 B" out of free text → { street: "stora gatan", number: "12b" }. */
export function parseStreet(input: string): { street: string; number: string } | null {
  const first = input.split(",")[0] ?? "";
  const m = first.match(/^\s*(\D+?)\s*(\d+)\s*([a-zA-Z])?(?![a-zA-Z])/);
  if (!m) return null;
  const street = fold(m[1]);
  if (!street) return null;
  return { street, number: `${m[2]}${(m[3] ?? "").toLowerCase()}` };
}

export function streetKey(street: string, houseNumber: string): string {
  return `${fold(street).replace(/ /g, "")}|${fold(houseNumber).replace(/ /g, "")}`;
}

export function haversineMeters(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
