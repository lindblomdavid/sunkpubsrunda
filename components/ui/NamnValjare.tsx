import { IkonBock } from "./ikoner";

export type Deltagare = {
  namn: string;
  /** Har låst in ett hak. Säger inget om vilket. */
  klar?: boolean;
};

type Props = {
  deltagare: Deltagare[];
  onValj: (namn: string) => void;
};

/** Första skärmen: vem är du? */
export function NamnValjare({ deltagare, onValj }: Props) {
  return (
    <section aria-labelledby="sunk-vem">
      <h1 id="sunk-vem" className="sunk-rubrik">
        Vem är du?
      </h1>
      <p className="sunk-ingress">
        Välj ditt namn och lås in ditt sunkhak. Ingen ser vad du valt förrän rundan avslöjas.
      </p>
      <ul className="sunk-namn">
        {deltagare.map((d) => (
          <li key={d.namn}>
            <button type="button" className="sunk-namn__val" onClick={() => onValj(d.namn)}>
              <span>{d.namn}</span>
              {d.klar ? (
                <span className="sunk-namn__status sunk-namn__status--klar">
                  <IkonBock />
                  Inlåst
                </span>
              ) : (
                <span className="sunk-namn__status">Inte valt</span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
