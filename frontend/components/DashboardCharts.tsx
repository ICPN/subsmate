import { formatEUR } from "@/lib/billing";
import type { getDashboardData } from "@/lib/queries";
import { computeSquareColumn } from "./bklit/bar-squares-layout";
import { Card } from "./ui";

type Dashboard = Awaited<ReturnType<typeof getDashboardData>>;
type Row = { id: string; label: string; value: number; color?: string };

function Bars({ rows, currency = false }: { rows: Row[]; currency?: boolean }) {
  const max = rows.reduce((largest, row) => Math.max(largest, row.value), 0);
  if (!rows.length || (!currency && !max)) {
    return <p className="p-4 text-[var(--ink-muted)]">Nessun abbonamento da mostrare.</p>;
  }

  return (
    <dl className="space-y-4 p-4">
      {rows.map(({ id, label, value, color }) => {
        // Bklit Bar Chart, con asse orizzontale e scala comune per ciascun confronto.
        const length = max ? (value / max) * 320 : 0;
        const { positions, squareSize } = computeSquareColumn({
          barLengthPx: length,
          squareSize: length < 16 ? length : 7,
          gap: 2,
          fit: true,
        });
        return (
          <div key={id} className="grid grid-cols-[1fr_auto] items-baseline gap-x-3 gap-y-1.5">
            <dt className="wrap-anywhere">{label}</dt>
            <dd className="tnum font-semibold">{currency ? formatEUR(value) : value}</dd>
            <dd aria-hidden="true" className="col-span-2 bg-[var(--surface)]">
              <svg viewBox="0 0 320 7" preserveAspectRatio="none" className="h-2 w-full">
                <path
                  fill={color ?? "var(--ink-navy)"}
                  d={positions.map((x) => `M${x} 0h${squareSize}v7H${x}Z`).join("")}
                />
              </svg>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

export function DashboardCharts({ byService, counters, due }: {
  byService: Dashboard["byService"];
  counters: Dashboard["counters"];
  due: number;
}) {
  const services = byService.map(({ _id, name, dueThisCycle }) => ({
    id: _id, label: name, value: dueThisCycle,
  }));
  // La query omette dal raggruppamento gli attivi privi di servizio.
  const remainder = Math.round((due - services.reduce((sum, row) => sum + row.value, 0)) * 100) / 100;
  if (remainder > 0) {
    services.push({ id: "missing", label: "Servizio non disponibile", value: remainder });
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Card title="Dovuto per servizio">
        <Bars rows={services} currency />
      </Card>
      <Card title="Abbonamenti per stato">
        <Bars rows={[
          { id: "late", label: "In ritardo", value: counters.in_ritardo, color: "var(--status-critical)" },
          { id: "soon", label: "In scadenza", value: counters.in_scadenza, color: "var(--status-warn)" },
          { id: "pending", label: "Da attivare", value: counters.da_attivare, color: "var(--status-neutral)" },
          { id: "ok", label: "In regola", value: counters.in_regola, color: "var(--status-ok)" },
        ]} />
      </Card>
    </div>
  );
}
