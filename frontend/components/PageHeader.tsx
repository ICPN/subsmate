import type { ReactNode } from "react";

/** Intestazione di pagina: titolo 28px Manrope 700, descrizione in Ink Muted (§4). */
export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4 border-b border-[var(--border)] pb-4">
      <div className="min-w-0 break-words">
        <h1 className="font-[family-name:var(--font-manrope)] text-[28px] font-bold leading-tight">
          {title}
        </h1>
        {description ? (
          <p className="mt-1 max-w-2xl text-sm text-[var(--ink-muted)]">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}
