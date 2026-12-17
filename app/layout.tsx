import type { Metadata, Viewport } from "next";
import { Masthead } from "@/components/Masthead";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sunkpubsrundan 18 dec · Aktieklubben",
  description: "Teckna ditt sunkhak i hemlighet. Listan avslöjas på fredag.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1b1f3a",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sv">
      <body>
        <Masthead />
        {children}
      </body>
    </html>
  );
}
