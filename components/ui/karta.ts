/** Länk som öppnar ett hak i Google Maps. */
export function kartlank(hak: string, adress: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${hak}, ${adress}`)}`;
}

/** Hela rundan som gångväg i Google Maps, i den ordning stoppen kommer. */
export function rundlank(stopp: { hak: string; adress: string }[]): string | null {
  if (stopp.length === 0) return null;
  const plats = stopp.map((s) => `${s.hak}, ${s.adress}`);
  const sista = plats[plats.length - 1];
  const mellan = plats.slice(0, -1);
  const delar = [
    "api=1",
    "travelmode=walking",
    `destination=${encodeURIComponent(sista)}`,
  ];
  if (mellan.length > 0) {
    delar.push(`origin=${encodeURIComponent(mellan[0])}`);
    if (mellan.length > 1) {
      delar.push(`waypoints=${encodeURIComponent(mellan.slice(1).join("|"))}`);
    }
  }
  return `https://www.google.com/maps/dir/?${delar.join("&")}`;
}
