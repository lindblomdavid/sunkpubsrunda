"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { PublicState, PublicStop } from "@/lib/types";
import { loadMine, saveMine, type Mine } from "@/lib/mine";
import { ArrowIcon, CheckIcon, DownIcon, PinIcon, WaitIcon } from "./Icons";

const POLL_MS = 8000;
// Redaction bars of different lengths, so the list doesn't look like a barcode.
const BAR_WIDTHS = ["82%", "58%", "94%", "66%", "74%", "50%", "88%"];

function formatLeg(m: number): string {
  if (m < 1000) return `ca ${m} m`;
  return `ca ${(m / 1000).toFixed(1).replace(".", ",")} km`;
}

function Stop({ stop, index }: { stop: PublicStop; index: number }) {
  return (
    <li className="stop" style={{ "--i": index } as React.CSSProperties}>
      <span className="stop-no" aria-hidden="true">
        {stop.order}
      </span>
      <div>
        <h3 className="stop-name">
          <span className="sr-only">Stopp {stop.order}: </span>
          {stop.name}
        </h3>
        <p className="stop-meta">
          {stop.address}. Tecknat av <b>{stop.participantName}</b>.
        </p>
        <div className="stop-links">
          <a className="maplink" href={stop.mapsUrl} target="_blank" rel="noopener noreferrer">
            <PinIcon />
            Öppna i Google Maps
          </a>
          {stop.metersToNext !== null && (
            <span className="leg">
              <DownIcon />
              {formatLeg(stop.metersToNext)}
              {stop.metersToNext > 3000 ? ", ta bussen" : ""}
            </span>
          )}
        </div>
      </div>
    </li>
  );
}

export function Board({ initial }: { initial: PublicState }) {
  const [state, setState] = useState(initial);
  const [mine, setMine] = useState<Mine | null>(null);
  // Play the unredaction once: on first paint of a revealed list, or when the reveal lands while watching.
  const [fresh, setFresh] = useState(initial.phase === "revealed");
  const phaseRef = useRef(initial.phase);

  useEffect(() => {
    setMine(loadMine());
  }, []);

  useEffect(() => {
    let stopped = false;
    async function tick() {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/state", { cache: "no-store" });
        if (!res.ok) return;
        const next = (await res.json()) as PublicState;
        if (stopped) return;
        if (next.phase === "revealed" && phaseRef.current !== "revealed") setFresh(true);
        phaseRef.current = next.phase;
        setState(next);
      } catch {
        /* offline in a basement bar: keep showing what we have */
      }
    }
    const id = window.setInterval(tick, POLL_MS);
    document.addEventListener("visibilitychange", tick);
    return () => {
      stopped = true;
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  // Forget a remembered pick the server no longer has (admin reset or struck).
  useEffect(() => {
    if (!mine) return;
    const me = state.participants.find((p) => p.id === mine.participantId);
    if (!me?.registered) {
      saveMine(null);
      setMine(null);
    }
  }, [state, mine]);

  const revealed = state.phase === "revealed";
  const total = state.participants.length;
  const absent = state.participants.filter((p) => !p.registered);

  return (
    <main className={`page${revealed ? "" : " has-dock"}`}>
      <h1 className="title">Sunkpubs&shy;rundan</h1>
      <p className="dateline">Fredag 18 december 2026 · Västerås kommun</p>

      <section className="market" aria-live="polite">
        <div className="market-line">
          <span className="market-state">
            <i className={`dot${revealed ? " is-closed" : ""}`} aria-hidden="true" />
            {revealed ? "Handelsstopp. Listan är avslöjad." : "Handeln är öppen"}
          </span>
          <span className="count">
            <strong>
              {state.registeredCount} av {total}
            </strong>{" "}
            {revealed ? "tecknade" : "har tecknat"}
          </span>
        </div>
        {!revealed && (
          <div className="meter" aria-hidden="true">
            {state.participants.map((p, i) => (
              <i key={p.id} className={i < state.registeredCount ? "on" : undefined} />
            ))}
          </div>
        )}
      </section>

      {revealed ? (
        <>
          <h2 className="h2" style={{ marginTop: "var(--s6)" }}>
            Gångordning
          </h2>
          <p className="lede">Vi börjar längst ut och jobbar oss in mot centrum. Likviditeten är bäst där.</p>
          {state.stops && state.stops.length > 0 ? (
            <ol className={`route${fresh ? " is-fresh" : ""}`}>
              {state.stops.map((s, i) => (
                <Stop key={s.participantId} stop={s} index={i} />
              ))}
            </ol>
          ) : (
            <p className="absent">Ingen hann teckna något. Marknaden var inte redo.</p>
          )}
          {absent.length > 0 && state.stops && state.stops.length > 0 && (
            <p className="absent">
              Stod över emissionen: {absent.map((p) => p.name).join(", ")}. {absent.length === 1 ? "Bjuder" : "De bjuder"}{" "}
              på första rundan.
            </p>
          )}
          {state.routeUrl && (
            <div className="stack">
              <a className="btn" href={state.routeUrl} target="_blank" rel="noopener noreferrer">
                Hela rutten i Google Maps
                <ArrowIcon />
              </a>
            </div>
          )}
        </>
      ) : (
        <>
          <table className="board">
            <caption className="sr-only">Vilka som har tecknat ett hak. Haken är hemliga tills listan avslöjas.</caption>
            <thead>
              <tr>
                <th scope="col">Kod</th>
                <th scope="col">Namn</th>
                <th scope="col" className="pick">
                  Hak
                </th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {state.participants.map((p, i) => (
                <tr key={p.id}>
                  <td className="ticker">{p.ticker}</td>
                  <th scope="row" className="who">
                    {p.name}
                  </th>
                  <td className="pick">
                    {p.registered ? (
                      <>
                        <span className="redacted" style={{ width: BAR_WIDTHS[i % BAR_WIDTHS.length] }} aria-hidden="true" />
                        <span className="sr-only">Hemligt</span>
                      </>
                    ) : (
                      <span className="pending" aria-hidden="true" />
                    )}
                  </td>
                  <td>
                    {p.registered ? (
                      <span className="status is-done">
                        <CheckIcon />
                        Tecknad
                      </span>
                    ) : (
                      <span className="status is-waiting">
                        <WaitIcon />
                        Avvaktar
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {mine && (
            <p className="mine">
              <small>Din teckning, sparad på den här telefonen</small>
              <strong>{mine.name}</strong>
              {mine.address}
            </p>
          )}

          <h2 className="h2">Så går det till</h2>
          <ol className="rules">
            <li>Välj ditt namn och hitta på en fyrsiffrig kod.</li>
            <li>Teckna ett sunkhak i Västerås kommun. Skultuna räknas. Stockholm gör det inte.</li>
            <li>Är haket redan taget får du veta att det är upptaget. Inte av vem, inte vilket.</li>
            <li>Ångrar du dig byter du hak med samma kod, ända fram till avslöjandet.</li>
            <li>På fredag avslöjas hela listan, med karta och gångordning.</li>
          </ol>
        </>
      )}

      <p className="fineprint">
        Riskvarning: placeringar i sunkhak kan både öka och minska i värde. Mest minska. Historisk avkastning är ingen
        garanti för framtida bakfylla.
        <br />
        <Link href="/admin">Styrelserummet</Link>
      </p>

      {!revealed && (
        <div className="dock">
          <div>
            <Link className="btn" href="/teckna">
              {mine ? "Byt hak" : "Teckna ditt hak"}
              <ArrowIcon />
            </Link>
          </div>
        </div>
      )}
    </main>
  );
}
