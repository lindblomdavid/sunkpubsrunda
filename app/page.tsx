import { Board } from "@/components/Board";
import { getPublicState } from "@/lib/state";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const state = await getPublicState();
  return <Board initial={state} />;
}
