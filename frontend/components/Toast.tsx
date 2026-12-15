"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "./useReducedMotion";

/** Notifica minimale, auto-dismiss: conferma dopo un salvataggio dentro un modale. */

type ToastState = { id: number; message: string };

const ToastContext = createContext<((message: string) => void) | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const reducedMotion = useReducedMotion();

  const sequence = useRef(0);
  const showToast = useCallback((message: string) => {
    const id = ++sequence.current;
    setToast({ id, message });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 4000);
  }, []);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div role="status" aria-live="polite" className="sr-only">
        {toast && <span key={toast.id}>{toast.message}</span>}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4 sm:right-4 sm:justify-end sm:px-0"
      >
        <AnimatePresence mode="popLayout">
          {toast && (
            <motion.div
              key={toast.id}
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: 8 }}
              transition={{ duration: reducedMotion ? 0 : 0.16 }}
              className="rounded-[var(--radius)] bg-[var(--ink-navy)] px-4 py-3 text-sm text-white shadow-lg"
            >
              <span className="mr-1.5">✅</span>
              {toast.message}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): (message: string) => void {
  const showToast = useContext(ToastContext);
  if (!showToast) throw new Error("useToast va usato dentro <ToastProvider>");
  return showToast;
}
