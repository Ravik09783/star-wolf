'use client';

import { useChartPalette } from '../ui/chart-mode';

/**
 * Sparkline — a tiny trend line (pure SVG, no library) for KPI tiles: the line in a quiet grey, the
 * latest point in the accent. Decorative: the tile states the number, so the SVG is aria-hidden and
 * `label` goes to screen readers.
 * Props: points (numbers, oldest first), label (what it shows), width? (default 96), height? (default 28), className?.
 */
export function Sparkline({
  points,
  label,
  width = 96,
  height = 28,
  className,
}: {
  points: number[];
  label: string;
  width?: number;
  height?: number;
  className?: string;
}) {
  const palette = useChartPalette();
  const clean = points.filter((p) => Number.isFinite(p));
  if (clean.length < 2) return null;
  const min = Math.min(...clean);
  const max = Math.max(...clean);
  const span = max - min || 1;
  const pad = 3;
  const x = (i: number) => pad + (i * (width - pad * 2)) / (clean.length - 1);
  const y = (v: number) => pad + (height - pad * 2) * (1 - (v - min) / span);
  const d = clean.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const last = clean.length - 1;
  return (
    <span className={className}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        aria-hidden="true"
        focusable="false"
      >
        <path
          d={d}
          fill="none"
          stroke={palette.quiet}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx={x(last)}
          cy={y(clean[last]!)}
          r={3}
          fill={palette.series[0]}
          stroke={palette.surface}
          strokeWidth={1.5}
        />
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}
