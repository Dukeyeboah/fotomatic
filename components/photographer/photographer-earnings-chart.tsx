"use client";

/** Lightweight SVG line chart. Pass `points` (0–1 per month) from booking data, or a zero baseline when empty. */
export function PhotographerEarningsChart({
  points: pointsProp,
}: {
  /** Normalized 0–1 values (e.g. 12 months); empty uses a zero baseline. */
  points?: number[];
}) {
  const w = 280;
  const h = 100;
  const pad = 8;
  const points =
    pointsProp && pointsProp.length > 0 ? pointsProp : Array(12).fill(0);
  const n = points.length;
  const coords = points.map((y, i) => {
    const x = pad + (i / Math.max(1, n - 1)) * (w - pad * 2);
    const yy = pad + (1 - y) * (h - pad * 2);
    return `${x},${yy}`;
  });
  const line = coords.join(" ");
  const area = `0,${h} ${line} ${w},${h}`;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="h-24 w-full max-w-full"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <linearGradient id="earnFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgb(135 157 91 / 0.25)" />
          <stop offset="100%" stopColor="rgb(135 157 91 / 0.02)" />
        </linearGradient>
      </defs>
      <polygon fill="url(#earnFill)" points={area} />
      <polyline
        fill="none"
        stroke="rgb(111 133 72)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={line}
      />
    </svg>
  );
}
