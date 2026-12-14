"use client";

import { useId, useRef, useState } from "react";
import { buttonPrimary, buttonSecondary } from "@/components/ui";
import { Field, inputClass } from "@/components/form";
import { DUE_SOON_DAYS } from "@/lib/billing";

/**
 * Avviso collettivo per gli abbonamenti in scadenza o in ritardo: indirizzi da incollare
 * nei destinatari e un testo generico, uguale per tutti. Gli importi restano
 * fuori perché cambiano da persona a persona: per quelli c'è «Vedi calcolo».
 *
 * Popover nativo come in PaymentReminder: top layer, niente portal.
 */

const VARIANTS = {
  in_scadenza: {
    title: "Email per chi è in scadenza",
    message: [
      "Ciao,",
      "",
      `il tuo abbonamento condiviso scade nei prossimi ${DUE_SOON_DAYS} giorni.`,
      "Ricordati di versare la quota entro la scadenza, così il servizio resta attivo senza interruzioni.",
      "",
      "Se hai già pagato, ignora pure questo messaggio.",
      "",
      "Grazie!",
    ].join("\n"),
  },
  in_ritardo: {
    title: "Email per chi è in ritardo",
    message: [
      "Ciao,",
      "",
      "il tuo abbonamento condiviso è scaduto e la quota risulta ancora da versare.",
      "Ti chiedo di saldarla appena possibile, così il servizio resta attivo senza interruzioni.",
      "",
      "Se hai già pagato, ignora pure questo messaggio.",
      "",
      "Grazie!",
    ].join("\n"),
  },
} as const;

type CopyState = "idle" | "done" | "failed";

export function StatusEmail({
  status,
  emails,
}: {
  status: keyof typeof VARIANTS;
  emails: string[];
}) {
  const variant = VARIANTS[status];
  const id = useId();
  const recipientsRef = useRef<HTMLTextAreaElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const [message, setMessage] = useState<string>(variant.message);
  const [copied, setCopied] = useState<{ target: "recipients" | "message"; state: CopyState }>({
    target: "recipients",
    state: "idle",
  });
  // La virgola la accettano Gmail e Outlook; il punto e virgola Gmail no.
  const recipients = emails.join(", ");

  async function copy(target: "recipients" | "message") {
    const ref = target === "recipients" ? recipientsRef : messageRef;
    try {
      await navigator.clipboard.writeText(target === "recipients" ? recipients : message);
      setCopied({ target, state: "done" });
    } catch {
      ref.current?.select();
      setCopied({ target, state: "failed" });
    }
  }

  function feedback(target: "recipients" | "message") {
    if (copied.target !== target || copied.state === "idle") return null;
    return (
      <span className="text-[var(--ink-muted)]">
        {copied.state === "done"
          ? target === "recipients"
            ? "Indirizzi copiati"
            : "Messaggio copiato"
          : "Copia non riuscita: il testo è selezionato, copialo con Ctrl+C."}
      </span>
    );
  }

  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        disabled={emails.length === 0}
        onClick={() => setCopied({ target: "recipients", state: "idle" })}
        className={buttonSecondary}
      >
        Prepara email
      </button>

      <div
        id={id}
        popover="auto"
        role="dialog"
        aria-labelledby={`${id}-title`}
        className="m-auto max-h-[90dvh] w-[min(36rem,calc(100vw-2rem))] overflow-y-auto rounded-[var(--radius)] border border-[var(--border)] bg-[var(--paper)] p-0 text-[var(--ink-navy)] shadow-lg outline-none"
      >
        <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
          <h2
            id={`${id}-title`}
            className="font-[family-name:var(--font-manrope)] text-[18px] font-semibold"
          >
            {variant.title}
          </h2>
          <button
            type="button"
            popoverTarget={id}
            popoverTargetAction="hide"
            aria-label="Chiudi"
            className="rounded-[var(--radius)] px-2 py-1 text-[var(--ink-muted)] hover:bg-[var(--surface)]"
          >
            ×
          </button>
        </div>

        <div className="space-y-4 px-4 py-4 text-sm">
          <Field label={`Destinatari (${emails.length})`}>
            <textarea
              ref={recipientsRef}
              readOnly
              className={`${inputClass} tnum`}
              rows={3}
              value={recipients}
            />
          </Field>
          <p className="text-xs text-[var(--ink-muted)]">
            Incollali in Ccn: così nessuno vede gli indirizzi degli altri.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => copy("recipients")} className={buttonPrimary}>
              Copia indirizzi
            </button>
            {feedback("recipients")}
          </div>

          <Field label="Messaggio">
            <textarea
              ref={messageRef}
              className={inputClass}
              rows={9}
              value={message}
              onChange={(event) => {
                setMessage(event.target.value);
                setCopied({ target: "message", state: "idle" });
              }}
            />
          </Field>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => copy("message")} className={buttonPrimary}>
              Copia messaggio
            </button>
            {feedback("message")}
          </div>
        </div>
      </div>
    </>
  );
}
