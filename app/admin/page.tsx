import type { Metadata } from "next";
import { AdminPanel } from "@/components/AdminPanel";

export const metadata: Metadata = { title: "Styrelserummet · Sunkpubsrundan" };

export default function AdminPage() {
  return <AdminPanel />;
}
