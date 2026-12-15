"use client";

import { useId, useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { useReducedMotion } from "./useReducedMotion";

/**
 * Dialog riusabile: overlay scuro + pannello centrato su desktop, foglio a
 * tutta larghezza ancorato in basso sotto i 640px (stesso markup, solo CSS).
 * Le ombre sono riservate a questo componente e a ConfirmDialog, che lo usa
 * (brand-guidelines.md §5: ombre solo per elementi sovrapposti).
 */
export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onCloseRef.current();
    }

    document.addEventListener("keydown", handleKeyDown);
    dialogRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus();
    };
  }, [open]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <ModalContent
          onClose={onClose}
          dialogRef={dialogRef}
          title={title}
          reducedMotion={reducedMotion}
        >
          {children}
        </ModalContent>
      )}
    </AnimatePresence>,
    document.body
  );
}

function ModalContent({ onClose, dialogRef, title, reducedMotion, children }: {
  onClose: () => void;
  dialogRef: React.RefObject<HTMLDivElement | null>;
  title: string;
  reducedMotion: boolean;
  children: ReactNode;
}) {
  const titleId = useId();
  const isPresent = useIsPresent();
  const duration = reducedMotion ? 0 : 0.16;
  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reducedMotion ? undefined : { opacity: 0 }}
      transition={{ duration }}
      inert={!isPresent}
      aria-hidden={!isPresent ? true : undefined}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.div
        ref={dialogRef}
        initial={reducedMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reducedMotion ? undefined : { opacity: 0, y: 8 }}
        transition={{ duration }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="max-h-[90dvh] w-full overflow-y-auto rounded-t-[var(--radius)] border border-[var(--border)] bg-[var(--paper)] shadow-lg outline-none sm:max-w-lg sm:rounded-[var(--radius)]"
      >
        <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-4">
          <h2
            id={titleId}
            className="font-[family-name:var(--font-manrope)] text-[18px] font-semibold"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi"
            className="rounded-[var(--radius)] px-2 py-1 text-[var(--ink-muted)] hover:bg-[var(--surface)]"
          >
            ×
          </button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  );
}
