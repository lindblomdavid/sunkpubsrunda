export type Participant = { id: string; name: string; ticker: string };

export const PARTICIPANTS: readonly Participant[] = [
  { id: "david", name: "David", ticker: "DAV" },
  { id: "simon", name: "Simon", ticker: "SIM" },
  { id: "kristoffer-k", name: "Kristoffer K", ticker: "KRK" },
  { id: "kristoffer-e", name: "Kristoffer E", ticker: "KRE" },
  { id: "jimmy", name: "Jimmy", ticker: "JIM" },
  { id: "robin", name: "Robin", ticker: "ROB" },
  { id: "zacke", name: "Zacke", ticker: "ZAC" },
];

export function findParticipant(id: unknown): Participant | undefined {
  return typeof id === "string" ? PARTICIPANTS.find((p) => p.id === id) : undefined;
}
