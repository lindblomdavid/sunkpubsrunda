"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import { IkonLas, IkonStopp } from "./ikoner";

/**
 * upptaget: någon annan har redan haket. Avslöjar aldrig vem.
 * utanfor:  adressen ligger inte i Västerås kommun.
 * okant:    något gick snett på vägen.
 */
export type HakFel = "upptaget" | "utanfor" | "okant";

export type HakVarde = { hak: string; adress: string };

const FELTEXT: Record<HakFel, { rubrik: string; text: string }> = {
  upptaget: {
    rubrik: "Upptaget, välj ett annat.",
    text: "Någon hann före. Vem det var får du veta när rundan avslöjas.",
  },
  utanfor: {
    rubrik: "Det där ligger utanför Västerås kommun.",
    text: "Välj ett hak innanför kommungränsen. Skultuna, Tillberga och de andra orterna räknas.",
  },
  okant: {
    rubrik: "Det gick inte att låsa in haket.",
    text: "Kolla uppkopplingen och försök igen.",
  },
};

type Props = {
  namn: string;
  /** Fylls i när någon ändrar sitt hak. */
  start?: HakVarde;
  fel?: HakFel | null;
  /** Ersätter standardtexten under felrubriken. */
  felText?: string;
  skickar?: boolean;
  onSkicka: (varde: HakVarde) => void;
  /** "Inte du?" Tillbaka till namnlistan. */
  onBytNamn?: () => void;
};

export function HakFormular({ namn, start, fel, felText, skickar, onSkicka, onBytNamn }: Props) {
  const id = useId();
  const [hak, setHak] = useState(start?.hak ?? "");
  const [adress, setAdress] = useState(start?.adress ?? "");
  const hakRef = useRef<HTMLInputElement>(null);
  const adressRef = useRef<HTMLInputElement>(null);

  // Vid nej: ställ markören där felet ska rättas.
  useEffect(() => {
    if (!fel || skickar) return;
    if (fel === "utanfor") adressRef.current?.focus();
    if (fel === "upptaget") hakRef.current?.select();
  }, [fel, skickar]);

  const redo = hak.trim().length > 0 && adress.trim().length > 0;
  const besked = fel ? FELTEXT[fel] : null;

  function skicka(e: FormEvent) {
    e.preventDefault();
    if (!redo || skickar) return;
    onSkicka({ hak: hak.trim(), adress: adress.trim() });
  }

  return (
    <section aria-labelledby={`${id}-rubrik`}>
      <h1 id={`${id}-rubrik`} className="sunk-rubrik">
        {start ? "Byt sunkhak" : "Ditt sunkhak"}
      </h1>
      <p className="sunk-ingress">
        <strong>{namn}</strong>, vilket hak tar du med klubben till? Det stannar mellan dig och appen.
        {onBytNamn ? (
          <>
            {" "}
            <button type="button" className="sunk-lank" onClick={onBytNamn}>
              Inte {namn}?
            </button>
          </>
        ) : null}
      </p>

      <form className="sunk-blad sunk-block" onSubmit={skicka} noValidate>
        <div className="sunk-falt">
          <label className="sunk-falt__etikett" htmlFor={`${id}-hak`}>
            Hakets namn
          </label>
          <input
            ref={hakRef}
            id={`${id}-hak`}
            className="sunk-falt__in"
            name="hak"
            type="text"
            autoComplete="off"
            autoCapitalize="words"
            enterKeyHint="next"
            maxLength={80}
            required
            value={hak}
            onChange={(e) => setHak(e.target.value)}
            aria-invalid={fel === "upptaget" ? true : undefined}
            aria-describedby={besked ? `${id}-fel` : undefined}
          />
        </div>

        <div className="sunk-falt">
          <label className="sunk-falt__etikett" htmlFor={`${id}-adress`}>
            Adress
          </label>
          <span className="sunk-falt__hjalp" id={`${id}-adresshjalp`}>
            Gata, nummer och ort. Måste ligga i Västerås kommun.
          </span>
          <input
            ref={adressRef}
            id={`${id}-adress`}
            className="sunk-falt__in"
            name="adress"
            type="text"
            autoComplete="off"
            enterKeyHint="done"
            maxLength={120}
            required
            value={adress}
            onChange={(e) => setAdress(e.target.value)}
            aria-invalid={fel === "utanfor" || fel === "upptaget" ? true : undefined}
            aria-describedby={
              besked ? `${id}-adresshjalp ${id}-fel` : `${id}-adresshjalp`
            }
          />
        </div>

        <div aria-live="assertive">
          {besked && !skickar ? (
            <div className="sunk-besked" id={`${id}-fel`} key={fel}>
              <IkonStopp />
              <div>
                <p className="sunk-besked__rubrik">{besked.rubrik}</p>
                <p className="sunk-besked__text">{felText ?? besked.text}</p>
              </div>
            </div>
          ) : null}
        </div>

        <button type="submit" className="sunk-knapp" disabled={!redo || skickar}>
          {skickar ? (
            <>
              Kollar haket
              <span className="sunk-vantar" aria-hidden>
                <i />
                <i />
                <i />
              </span>
            </>
          ) : (
            <>
              <IkonLas />
              {start ? "Lås in nya haket" : "Lås in mitt hak"}
            </>
          )}
        </button>
      </form>
    </section>
  );
}
