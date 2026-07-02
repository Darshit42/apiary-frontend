import { useMetrics } from "../lib/queries";
import { AsyncBlock, fmtUsd } from "./ui";

function Spark({ points }: { points: number[] }) {
  if (points.length < 2) return <span className="muted small">accumulating…</span>;
  const w = 260, h = 40;
  const max = Math.max(...points), min = Math.min(...points, 0);
  const rng = max - min || 1;
  const d = points
    .map((v, i) => `${((i / (points.length - 1)) * w).toFixed(1)},${(h - ((v - min) / rng) * h).toFixed(1)}`)
    .join(" ");
  return (
    <svg width={w} height={h} aria-label="cumulative cost">
      <polyline fill="none" stroke="var(--accent)" strokeWidth="2" points={d} />
    </svg>
  );
}

export function CostTrend() {
  const q = useMetrics();
  return (
    <div className="trend">
      <AsyncBlock query={q}>
        {(m) => (
          <>
            <div>
              <div className="stat-label">cumulative cost / tokens over run</div>
              <div className="stat-value">{fmtUsd(m.total_cost_usd)}</div>
              <div className="stat-sub">
                resolved {m.total_resolved} · escalated {m.escalated} · quarantined {m.quarantined}
              </div>
            </div>
            <Spark points={m.cost_series.map((p) => p.cumulative_usd)} />
          </>
        )}
      </AsyncBlock>
    </div>
  );
}
