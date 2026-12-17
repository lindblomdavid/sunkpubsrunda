"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PARTICIPANTS } from "@/lib/participants";
import type { PublicState, RegisterError } from "@/lib/types";
import { loadMine, saveMine } from "@/lib/mine";
import { ArrowIcon, CheckIcon, StopIcon } from "./Icons";

type Problem = { title: string; body: string; field?: "who" | "code" | "name" | "address" };

const PROBLEMS: Record<RegisterError | "network", Problem> = {
  taken: {
    title: "Upptaget – välj ett annat hak",
    body: "Någon hann före dig till det stället. Vi säger inte vem. Hade du redan ett hak ligger det kvar tills du tecknar ett nytt.",
    field: "name",
  },
  outside: {
    title: "Utanför hemmamarknaden",
    body: "Adressen ligger inte i Västerås kommun. Välj ett hak innanför kommungränsen.",
    field: "address",
  },
  not_found: {
    title: "Vi hittar inte adressen",
    body: "Kolla stavningen och ta med gatunummer, till exempel Stora Gatan 1.",
    field: "address",
  },
  geocoder_down: {
    title: "Karttjänsten svarar inte",
    body: "Ditt hak är inte sparat. Vänta en liten stund och försök igen.",
  },
  wrong_code: {
    title: "Fel kod",
    body: "Det där är inte koden du valde första gången. Försök igen, eller be styrelsen stryka din teckning så får du börja om.",
    field: "code",
  },
  too_many_attempts: {
    title: "För många försök",
    body: "Kontot är spärrat i tio minuter. Ta en öl och försök sedan igen.",
    field: "code",
  },
  locked: {
    title: "Handeln är stängd",
    body: "Listan är redan avslöjad, så det går inte att teckna eller byta hak längre.",
  },
  invalid: {
    title: "Något saknas",
    body: "Välj ditt namn, skriv en kod med fyra siffror, hakets namn och en adress med gatunummer.",
  },
  busy: {
    title: "Kö i kassan",
    body: "Flera tecknar samtidigt. Ditt hak är inte sparat. Försök igen om några sekunder.",
  },
  network: {
    title: "Ingen kontakt med servern",
    body: "Ditt hak är inte sparat. Kolla täckningen och försök igen.",
  },
};

export function RegisterForm({ initial }: { initial: PublicState }) {
  const [state] = useState(initial);
  const [who, setWho] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [done, setDone] = useState<{ name: string; address: string; changed: boolean } | null>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const mine = loadMine();
    if (mine && PARTICIPANTS.some((p) => p.id === mine.participantId)) setWho(mine.participantId);
  }, []);

  useEffect(() => {
    if (problem) alertRef.current?.focus();
  }, [problem]);
  useEffect(() => {
    if (done) doneRef.current?.focus();
  }, [done]);

  const already = state.participants.find((p) => p.id === who)?.registered ?? false;
  const ready = who !== "" && /^\d{4}$/.test(code) && name.trim().length >= 2 && address.trim().length >= 3;

  if (state.phase === "revealed") {
    return (
      <main className="page">
        <h1 className="title">Handeln är stängd</h1>
        <p className="dateline">Listan är avslöjad. Nu är det bara att gå dit.</p>
        <div className="stack">
          <Link className="btn" href="/">
            Till listan
            <ArrowIcon />
          </Link>
        </div>
      </main>
    );
  }

  if (done) {
    return (
      <main className="page">
        <h1 className="title" tabIndex={-1} ref={doneRef} style={{ outline: "none" }}>
          {done.changed ? "Haket är bytt" : "Affären är i hamn"}
        </h1>
        <p className="dateline">Håll tyst om det till fredag. Insiderhandel är fult.</p>
        <dl className="receipt">
          <div>
            <dt>Tecknare</dt>
            <dd>{PARTICIPANTS.find((p) => p.id === who)?.name}</dd>
          </div>
          <div>
            <dt>Hak</dt>
            <dd>{done.name}</dd>
          </div>
          <div>
            <dt>Adress</dt>
            <dd>{done.address}</dd>
          </div>
          <div>
            <dt>Kod</dt>
            <dd>Den du just valde. Kom ihåg den om du vill byta.</dd>
          </div>
        </dl>
        <div className="stack">
          <Link className="btn" href="/">
            Till listan
            <ArrowIcon />
          </Link>
          <button
            type="button"
            className="btn is-quiet"
            onClick={() => {
              setDone(null);
              setName("");
              setAddress("");
            }}
          >
            Ångra och byt hak
          </button>
        </div>
      </main>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!ready) {
      setProblem(PROBLEMS.invalid);
      return;
    }
    setBusy(true);
    setProblem(null);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ participantId: who, code, name, address }),
      });
      const data = (await res.json()) as
        | { ok: true; changed: boolean; bar: { name: string; address: string } }
        | { ok: false; error: RegisterError };
      if (data.ok) {
        saveMine({ participantId: who, name: data.bar.name, address: data.bar.address });
        setDone({ ...data.bar, changed: data.changed });
      } else {
        setProblem(PROBLEMS[data.error] ?? PROBLEMS.network);
      }
    } catch {
      setProblem(PROBLEMS.network);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page">
      <h1 className="title">Teckna ditt hak</h1>
      <p className="dateline">Ett hak per person. Ingen ser vad du väljer förrän på fredag.</p>

      <form className="form" onSubmit={submit} noValidate>
        <fieldset className="field">
          <legend className="label">Vem är du?</legend>
          <div className="people">
            {state.participants.map((p) => (
              <div className="person" key={p.id}>
                <input
                  type="radio"
                  name="who"
                  id={`who-${p.id}`}
                  value={p.id}
                  checked={who === p.id}
                  onChange={() => {
                    setWho(p.id);
                    setProblem(null);
                  }}
                />
                <label htmlFor={`who-${p.id}`}>
                  {p.name}
                  <small>
                    {p.registered && (
                      <>
                        <CheckIcon />
                        <span className="sr-only">har tecknat, </span>
                      </>
                    )}
                    {p.ticker}
                  </small>
                </label>
              </div>
            ))}
          </div>
        </fieldset>

        <div className="field">
          <label className="label" htmlFor="code">
            {already ? "Din kod" : "Välj en kod"}
          </label>
          <p className="hint" id="code-hint">
            {already
              ? "Du har redan tecknat. Skriv samma fyra siffror som förra gången, så byter vi ut ditt hak."
              : "Fyra siffror. Du behöver dem om du vill byta hak senare."}
          </p>
          <input
            id="code"
            className="input is-code"
            type="password"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={4}
            autoComplete="off"
            aria-describedby="code-hint"
            aria-invalid={problem?.field === "code" || undefined}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 4))}
          />
        </div>

        <div className="field">
          <label className="label" htmlFor="bar-name">
            Vad heter haket?
          </label>
          <input
            id="bar-name"
            className="input"
            type="text"
            maxLength={80}
            autoComplete="off"
            autoCapitalize="words"
            placeholder="Gyllene Pilsnern"
            aria-invalid={problem?.field === "name" || undefined}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="field">
          <label className="label" htmlFor="bar-address">
            Var ligger det?
          </label>
          <p className="hint" id="address-hint">
            Gata och nummer. Ligger det utanför stan, skriv orten också.
          </p>
          <input
            id="bar-address"
            className="input"
            type="text"
            maxLength={140}
            autoComplete="off"
            placeholder="Stora Gatan 1"
            aria-describedby="address-hint"
            aria-invalid={problem?.field === "address" || undefined}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </div>

        {problem && (
          <div className="alert" role="alert" tabIndex={-1} ref={alertRef}>
            <StopIcon />
            <div>
              <strong>{problem.title}</strong>
              {problem.body}
            </div>
          </div>
        )}

        <button className="btn" type="submit" aria-disabled={!ready || busy}>
          {busy ? (
            <>
              <span className="spinner" aria-hidden="true" />
              Kollar kartan och orderboken
            </>
          ) : already ? (
            "Byt till det här haket"
          ) : (
            "Teckna haket"
          )}
        </button>
      </form>
    </main>
  );
}
