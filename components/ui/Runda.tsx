import type { CSSProperties } from "react";
import { IkonNal, IkonPil } from "./ikoner";
import { kartlank, rundlank } from "./karta";
import { Prislapp } from "./Prislapp";

export type Stopp = {
  hak: string;
  adress: string;
  /** Vem som valde haket. */
  vem: string;
  /** Egen kartlänk. Annars byggs en Google Maps-länk av namn och adress. */
  kartUrl?: string;
};

type Props = {
  /** I den ordning rundan ska gås. */
  stopp: Stopp[];
  /** Egen länk till hela rutten. Annars byggs en gångväg i Google Maps. */
  rundUrl?: string;
};

/** Avslöjandet: alla hak i ordning, med kartlänkar. */
export function Runda({ stopp, rundUrl }: Props) {
  const helaRundan = rundUrl ?? rundlank(stopp);
  return (
    <section aria-labelledby="sunk-runda">
      <h1 id="sunk-runda" className="sunk-rubrik">
        Kvällens runda
      </h1>
      <p className="sunk-ingress">
        {stopp.length} hak, {stopp.length} skyldiga. Här är ordningen.
      </p>

      {helaRundan ? (
        <div className="sunk-knapprad">
          <a className="sunk-knapp" href={helaRundan} target="_blank" rel="noreferrer">
            Hela rundan i kartan
            <IkonPil />
          </a>
        </div>
      ) : null}

      <ol className="sunk-runda">
        {stopp.map((s, i) => (
          <li
            key={`${s.vem}-${s.hak}`}
            className="sunk-stopp"
            style={{ "--i": i } as CSSProperties}
          >
            <Prislapp etikett={`Stopp ${i + 1}`}>{i + 1}</Prislapp>
            <div>
              <h2 className="sunk-stopp__hak">{s.hak}</h2>
              <p className="sunk-stopp__adress">{s.adress}</p>
              <p className="sunk-stopp__vem">
                Valt av <strong>{s.vem}</strong>
              </p>
              <a
                className="sunk-stopp__karta"
                href={s.kartUrl ?? kartlank(s.hak, s.adress)}
                target="_blank"
                rel="noreferrer"
              >
                <IkonNal />
                Visa i kartan
              </a>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
