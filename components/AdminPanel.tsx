"use client";

import { useState } from "react";
import type { PublicState } from "@/lib/types";
import { StopIcon } from "./Icons";

type Action = "status" | "reveal" | "reopen" | "reset" | "clear";

const ERRORS: Record<string, string> = {
  wrong_pin: "Fel PIN. Styrelserummet är låst för obehöriga.",
  too_many_attempts: "För många felaktiga försök. Vänta fem minuter och försök igen.",
  pin_unset: "Ingen ADMIN_PIN är satt på servern. Lägg till den i Vercel under Environment Variables och driftsätt om.",
  invalid: "Servern förstod inte begäran. Ladda om sidan och försök igen.",
  network: "Ingen kontakt med servern. Inget har ändrats. Försök igen.",
};

export function AdminPanel() {
  const [pin, setPin] = useState("");
  const [state, setState] = useState<PublicState | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [armed, setArmed] = useState<string | null>(null);

  async function call(action: Action, participantId?: string, doneText?: string) {
    setBusy(participantId ? `${action}:${participantId}` : action);
    setError(null);
    setNotice(null);
    setArmed(null);
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin, action, participantId }),
      });
      const data = (await res.json()) as { ok: true; state: PublicState } | { ok: false; error: string };
      if (data.ok) {
        setState(data.state);
        if (doneText) setNotice(doneText);
      } else {
        setError(ERRORS[data.error] ?? ERRORS.network);
        if (data.error === "wrong_pin") setState(null);
      }
    } catch {
      setError(ERRORS.network);
    } finally {
      setBusy(null);
    }
  }

  /** Destructive buttons need two taps: the first arms, the second fires. */
  function confirmThen(key: string, run: () => void) {
    if (armed === key) run();
    else setArmed(key);
  }

  const alert = error && (
    <div className="alert" role="alert">
      <StopIcon />
      <div>{error}</div>
    </div>
  );

  if (!state) {
    return (
      <main className="page">
        <h1 className="title">Styrelse&shy;rummet</h1>
        <p className="dateline">Här avslöjas listan. Endast för den som har PIN-koden.</p>
        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault();
            if (pin) void call("status");
          }}
        >
          <div className="field">
            <label className="label" htmlFor="pin">
              PIN
            </label>
            <input
              id="pin"
              className="input"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
            />
          </div>
          {alert}
          <button className="btn" type="submit" aria-disabled={!pin || busy !== null}>
            {busy ? "Låser upp" : "Lås upp"}
          </button>
        </form>
      </main>
    );
  }

  const revealed = state.phase === "revealed";

  return (
    <main className="page">
      <h1 className="title">Styrelse&shy;rummet</h1>
      <p className="dateline">
        {revealed ? "Listan är avslöjad och handeln stängd." : "Handeln är öppen."} {state.registeredCount} av{" "}
        {state.participants.length} har tecknat.
      </p>

      <div className="stack" style={{ marginTop: "var(--s5)" }}>
        {notice && (
          <p className="notice" role="status">
            {notice}
          </p>
        )}
        {alert}
        {revealed ? (
          <button
            className="btn"
            type="button"
            aria-disabled={busy !== null}
            onClick={() => call("reopen", undefined, "Handeln är öppen igen. Haken är hemliga på nytt.")}
          >
            Öppna handeln igen
          </button>
        ) : (
          <button
            className="btn"
            type="button"
            aria-disabled={busy !== null}
            onClick={() =>
              confirmThen("reveal", () => call("reveal", undefined, "Listan är avslöjad. Alla ser nu alla hak."))
            }
          >
            {armed === "reveal" ? "Säker? Tryck igen för att avslöja" : "Avslöja listan"}
          </button>
        )}
        <p className="hint">
          {revealed
            ? "Öppnar du igen döljs haken och folk kan byta. Det de redan har sett går inte att ta tillbaka."
            : "Avslöjandet låser alla teckningar och visar hak, karta och gångordning för alla."}
        </p>
      </div>

      <h2 className="h2">Tecknare</h2>
      <p className="hint">Har någon glömt sin kod? Stryk teckningen, så får personen börja om med ny kod.</p>
      <ul className="admin-list">
        {state.participants.map((p) => (
          <li key={p.id}>
            <span className="who">
              {p.name}
              <small>{p.registered ? "Har tecknat" : "Avvaktar"}</small>
            </span>
            {p.registered && !revealed && (
              <button
                type="button"
                className="btn is-danger is-small"
                aria-disabled={busy !== null}
                onClick={() =>
                  confirmThen(`clear:${p.id}`, () => call("clear", p.id, `${p.name}s teckning och kod är strukna.`))
                }
              >
                {armed === `clear:${p.id}` ? "Tryck igen" : "Stryk"}
              </button>
            )}
          </li>
        ))}
      </ul>

      <h2 className="h2">Börja om från noll</h2>
      <p className="hint">Tar bort alla hak och alla koder och öppnar handeln. Går inte att ångra.</p>
      <div className="stack" style={{ marginTop: "var(--s3)" }}>
        <button
          className="btn is-danger"
          type="button"
          aria-disabled={busy !== null}
          onClick={() => confirmThen("reset", () => call("reset", undefined, "Allt är nollställt. Handeln är öppen."))}
        >
          {armed === "reset" ? "Säker? Tryck igen för att radera allt" : "Nollställ allt"}
        </button>
      </div>
    </main>
  );
}
