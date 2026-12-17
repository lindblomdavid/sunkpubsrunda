"use client";

import { useState } from "react";
import { Lage } from "./MittHak";

type Props = {
  antalKlara: number;
  antalTotalt: number;
  skickar?: boolean;
  onAvsloja: () => void;
};

/** För den som håller i rundan: avslöja alla hak. Frågar en gång till, går inte att ångra. */
export function Avsloja({ antalKlara, antalTotalt, skickar, onAvsloja }: Props) {
  const [saker, setSaker] = useState(false);
  const kvar = antalTotalt - antalKlara;

  return (
    <section aria-labelledby="sunk-avsloja">
      <h1 id="sunk-avsloja" className="sunk-rubrik sunk-rubrik--liten">
        Avslöja rundan
      </h1>
      <p className="sunk-ingress">
        Alla hak visas för alla och ingen kan byta längre. Det går inte att ångra.
      </p>
      <Lage antalKlara={antalKlara} antalTotalt={antalTotalt} />

      {saker ? (
        <div className="sunk-knapprad sunk-knapprad--sida">
          <button type="button" className="sunk-knapp" disabled={skickar} onClick={onAvsloja}>
            {skickar ? "Avslöjar" : kvar > 0 ? `Avslöja utan ${kvar}` : "Ja, avslöja"}
          </button>
          <button
            type="button"
            className="sunk-knapp sunk-knapp--stilla"
            disabled={skickar}
            onClick={() => setSaker(false)}
          >
            Vänta lite
          </button>
        </div>
      ) : (
        <div className="sunk-knapprad">
          <button type="button" className="sunk-knapp" onClick={() => setSaker(true)}>
            Avslöja rundan
          </button>
        </div>
      )}
    </section>
  );
}
