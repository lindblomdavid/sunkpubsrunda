"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Masthead() {
  const path = usePathname();
  return (
    <header className="masthead">
      <div className="masthead-inner">
        <Link href="/" className="wordmark" aria-label="SUNK7, till listan">
          SUNK<span>7</span>
        </Link>
        <nav className="nav" aria-label="Huvudmeny">
          <Link href="/" aria-current={path === "/" ? "page" : undefined}>
            Listan
          </Link>
          <Link href="/teckna" aria-current={path === "/teckna" ? "page" : undefined}>
            Teckna
          </Link>
        </nav>
      </div>
    </header>
  );
}
