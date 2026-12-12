import Link from "next/link";
import { ArrowUpRight, type LucideIcon } from "lucide-react";

export function PhotographerStatCard({
  label,
  valueDisplay,
  subtext,
  icon: Icon,
  viewHref,
}: {
  label: string;
  valueDisplay: string;
  subtext: string;
  icon: LucideIcon;
  viewHref: string;
}) {
  return (
    <Link className="foto-metric-card" href={viewHref}>
      <div className="foto-metric-label">
        <span>{label}</span>
        <Icon size={18} strokeWidth={1.6} />
      </div>
      <strong className="foto-metric-value">{valueDisplay}</strong>
      <div className="foto-metric-foot">
        <span>{subtext}</span>
        <ArrowUpRight size={15} />
      </div>
    </Link>
  );
}
