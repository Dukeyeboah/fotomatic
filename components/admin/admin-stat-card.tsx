import type { LucideIcon } from "lucide-react";
import { TrendingDown, TrendingUp } from "lucide-react";

export function AdminStatCard({
  label,
  value,
  deltaPct,
  icon: Icon,

  valueIsCurrency,
}: {
  label: string;
  value: string | number;
  deltaPct: number;
  icon: LucideIcon;
  tintClass: string;
  valueIsCurrency?: boolean;
}) {
  const display =
    valueIsCurrency && typeof value === "number"
      ? `$${value.toLocaleString()}`
      : String(value);
  const up = deltaPct >= 0;

  return (
    <div className="foto-metric-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-zinc-500">{label}</p>
          <p className="foto-metric-value">{display}</p>
          <p
            className={`mt-2 inline-flex items-center gap-1 text-xs font-semibold ${up ? "text-emerald-700" : "text-red-600"}`}
          >
            {up ? (
              <TrendingUp className="h-3.5 w-3.5" strokeWidth={2} />
            ) : (
              <TrendingDown className="h-3.5 w-3.5" strokeWidth={2} />
            )}
            {up ? "+" : ""}
            {deltaPct}% vs previous period
          </p>
        </div>
        <div className="text-zinc-400">
          <Icon className="h-5 w-5" strokeWidth={1.75} />
        </div>
      </div>
    </div>
  );
}
