import { useMetrics } from "../lib/queries";
import { AsyncBlock, fmtPct, fmtUsd } from "./ui";

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="stat">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}

export function MetricsStrip() {
  const q = useMetrics();
  return (
    <div className="strip">
      <AsyncBlock query={q}>
        {(m) => (
          <>
            <Stat
              label="Zero-touch rate"
              value={fmtPct(m.zero_touch_rate)}
              sub={`of fleet-handled (${m.resolved_zero_touch}/${m.fleet_routed})`}
            />
            <Stat
              label="Cost / resolved · fully-loaded"
              value={fmtUsd(m.fully_loaded_cost_per_resolved_usd)}
              sub={`total spend ${fmtUsd(m.total_cost_usd)} ÷ ${m.total_resolved} resolved`}
            />
            <Stat
              label="Cost / resolved · fleet-marginal"
              value={fmtUsd(m.fleet_marginal_cost_per_resolved_usd)}
              sub={`fleet spend ${fmtUsd(m.fleet_cost_usd)} ÷ ${m.total_resolved} resolved`}
            />
            <Stat
              label="Fleet needs-human"
              value={fmtPct(m.fleet_needs_human_rate)}
              sub={`lower bound · ${m.quarantined} quarantined`}
            />
          </>
        )}
      </AsyncBlock>
    </div>
  );
}
