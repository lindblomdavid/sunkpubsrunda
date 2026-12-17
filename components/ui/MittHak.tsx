import { IkonLas } from "./ikoner";
import { Prislapp } from "./Prislapp";

type Props = {
  namn: string;
  hak: string;
  adress: string;
  antalKlara: number;
  antalTotalt: number;
  /** Utelämna när registreringen är stängd. */
  onAndra?: () => void;
  onBytNamn?: () => void;
};

/** Efter inlåsning: ditt eget hak och hur många som valt. Inget om de andras. */
export function MittHak({ namn, hak, adress, antalKlara, antalTotalt, onAndra, onBytNamn }: Props) {
  const kvar = antalTotalt - antalKlara;
  return (
    <section aria-labelledby="sunk-klart">
      <div className="sunk-hjalte">
        <div>
          <h1 id="sunk-klart" className="sunk-rubrik">
            Inlåst, {namn}.
          </h1>
          <p className="sunk-ingress">Håll tätt till avslöjandet.</p>
        </div>
        <Prislapp
          stor
          under="har valt"
          etikett={`${antalKlara} av ${antalTotalt} har valt`}
          style={{ ["--lapp" as string]: "6.5rem" }}
        >
          {antalKlara}/{antalTotalt}
        </Prislapp>
      </div>

      <div className="sunk-kvitto">
        <p className="sunk-kvitto__hak">{hak}</p>
        <p className="sunk-kvitto__adress">{adress}</p>
        <p className="sunk-kvitto__not">
          <IkonLas />
          Syns bara för dig
        </p>
        {onAndra ? (
          <button type="button" className="sunk-lank" onClick={onAndra}>
            Byt hak
          </button>
        ) : null}
      </div>

      <Lage antalKlara={antalKlara} antalTotalt={antalTotalt} />

      {onBytNamn ? (
        <p className="sunk-fot">
          <button type="button" className="sunk-lank" onClick={onBytNamn}>
            Inte {namn}?
          </button>
        </p>
      ) : null}
      <span className="sunk-dold" aria-live="polite">
        {kvar === 0 ? "Alla har valt." : `${kvar} kvar.`}
      </span>
    </section>
  );
}

/** Sju glas, ett fylls per inlåst hak. */
export function Lage({ antalKlara, antalTotalt }: { antalKlara: number; antalTotalt: number }) {
  const kvar = antalTotalt - antalKlara;
  return (
    <div className="sunk-block">
      <p className="sunk-lage__text">
        <strong>
          {kvar === 0
            ? "Alla har valt."
            : kvar === 1
              ? "En kvar som velar."
              : `${kvar} kvar som velar.`}
        </strong>
        {kvar === 0 ? "Nu väntar vi bara på avslöjandet." : "Rundan avslöjas när alla är klara."}
      </p>
      <ul className="sunk-glas" aria-hidden>
        {Array.from({ length: antalTotalt }, (_, i) => (
          <li key={i} data-full={i < antalKlara ? "true" : "false"} />
        ))}
      </ul>
    </div>
  );
}
