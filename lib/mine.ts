/** Remembers this phone's own pick so its owner can see it again. Local only, never sent anywhere. */
export type Mine = { participantId: string; name: string; address: string };

const KEY = "sunkhak:mitt-hak";

export function loadMine(): Mine | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Mine) : null;
  } catch {
    return null;
  }
}

export function saveMine(mine: Mine | null) {
  try {
    if (mine) window.localStorage.setItem(KEY, JSON.stringify(mine));
    else window.localStorage.removeItem(KEY);
  } catch {
    /* private mode: fine */
  }
}
