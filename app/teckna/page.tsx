import type { Metadata } from "next";
import { RegisterForm } from "@/components/RegisterForm";
import { getPublicState } from "@/lib/state";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Teckna ditt hak · Sunkpubsrundan" };

export default async function TecknaPage() {
  const state = await getPublicState();
  return <RegisterForm initial={state} />;
}
