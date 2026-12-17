import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  /** Visas till höger i toppen. */
  datum?: string;
  fot?: ReactNode;
};

/** Sidans ram: märke, datum och en smal mobilspalt. */
export function Skal({ children, datum = "Västerås, fre 18 dec", fot }: Props) {
  return (
    <div className="sunk-skal">
      <header className="sunk-topp">
        <span className="sunk-marke">Sunkpubsrundan</span>
        <span className="sunk-datum">{datum}</span>
      </header>
      <main className="sunk-innehall">{children}</main>
      {fot ? <footer className="sunk-fot">{fot}</footer> : null}
    </div>
  );
}
