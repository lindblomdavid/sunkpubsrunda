import type { CSSProperties, ReactNode } from "react";

// Stjärnformad prislapp, som "Stor stark 39:-" i fönstret. Ritad en gång.
const UDDAR = 14;
const STJARNA = Array.from({ length: UDDAR * 2 }, (_, i) => {
  const r = i % 2 === 0 ? 50 : 41;
  const v = (Math.PI * i) / UDDAR - Math.PI / 2;
  return `${(50 + r * Math.cos(v)).toFixed(2)},${(50 + r * Math.sin(v)).toFixed(2)}`;
}).join(" ");

type Props = {
  children: ReactNode;
  /** Liten rad under siffran, t.ex. "har valt". */
  under?: ReactNode;
  stor?: boolean;
  /** Läses upp i stället för innehållet. */
  etikett?: string;
  style?: CSSProperties;
};

export function Prislapp({ children, under, stor, etikett, style }: Props) {
  return (
    <span
      className={stor ? "sunk-lapp sunk-lapp--stor" : "sunk-lapp"}
      style={style}
      role={etikett ? "img" : undefined}
      aria-label={etikett}
    >
      <svg viewBox="0 0 100 100" aria-hidden focusable={false}>
        <polygon points={STJARNA} />
      </svg>
      <span className="sunk-lapp__text" aria-hidden={etikett ? true : undefined}>
        {children}
        {under ? <small>{under}</small> : null}
      </span>
    </span>
  );
}
