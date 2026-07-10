import { useMetrics, useRunHealth } from "../lib/queries";
import { fmtPct, fmtUsd, Sparkline } from "../components/ui";

// Analytics: the honest metric definitions, on the SAME compact stat cards as the
// Overview page (no oversized full-width rows). Labels are kept verbatim — this is
// a density/consistency change, not a data change.
export function Analytics() {
  const m = useMetrics(false);   // heavy aggregate — manual refresh, not auto-poll
  const r = useRunHealth();
  const md = m.data;
  const rd = r.data;

  return (
    <div>
      <div className="section-title">
        Outcome &amp; cost
        <span className="st-aux muted small">updates on Refresh (heavy aggregate)</span>
      </div>
      <div className="statgrid cols-4">
        <Stat value={fmtPct(md?.zero_touch_rate)} label="Zero-touch rate"
          sub={md ? `of fleet-handled (${md.resolved_zero_touch}/${md.fleet_routed})` : undefined} cls="stat-good" />
        <Stat value={fmtUsd(md?.fully_loaded_cost_per_resolved_usd)} label="Cost / resolved · fully-loaded"
          sub={md ? `${fmtUsd(md.total_cost_usd)} ÷ ${md.total_resolved} resolved` : undefined} />
        <Stat value={fmtUsd(md?.fleet_marginal_cost_per_resolved_usd)} label="Cost / resolved · fleet-marginal"
          sub={md ? `${fmtUsd(md.fleet_cost_usd)} ÷ ${md.total_resolved} resolved` : undefined} />
        <Stat value={fmtPct(md?.fleet_needs_human_rate)} label="Fleet needs-human"
          sub={md ? `lower bound · ${md.quarantined} quarantined` : undefined} cls="stat-warn" />
      </div>

      <div className="section-title">
        Run health
        {rd && <span className={`st-aux pill ${rd.ok ? "pill-fleet" : "pill-escalate"}`}>
          {rd.ok ? "healthy" : "needs attention"}
        </span>}
      </div>
      <div className="statgrid cols-4">
        <Stat value={rd ? (rd.timers_firing ? "Firing" : "STALLED") : "—"} label="Timers"
          cls={rd && !rd.timers_firing ? "stat-bad" : "stat-good"} />
        <Stat value={rd ? String(rd.fail_to_start) : "—"} label="Failed deliveries"
          cls={rd && rd.fail_to_start > 0 ? "stat-bad" : undefined} />
        <Stat value={rd ? String(rd.unresolved_stalls) : "—"} label="Unresolved stalls"
          cls={rd && rd.unresolved_stalls > 0 ? "stat-bad" : undefined} />
        <Stat value={rd?.rate.remaining != null ? `${rd.rate.remaining}` : "—"} label="GitHub rate remaining"
          sub={rd?.rate.limit != null ? `of ${rd.rate.limit}` : undefined}
          cls={rd && !rd.rate.healthy ? "stat-warn" : undefined} />
      </div>

      <div className="section-title">Cost over run</div>
      <div className="card">
        <div className="row" style={{ alignItems: "flex-end", justifyContent: "space-between" }}>
          <div>
            <div className="metric-big">{fmtUsd(md?.total_cost_usd)}</div>
            <div className="muted small">
              {md ? `${md.total_resolved} resolved · ${md.escalated} escalated · ${md.quarantined} quarantined` : "—"}
            </div>
          </div>
          <div className="muted small">cumulative</div>
        </div>
        <div className="spark-wrap">
          <Sparkline points={md?.cost_series?.map((p) => p.cumulative_usd) ?? []} h={54} />
        </div>
      </div>
    </div>
  );
}

function Stat({ value, label, sub, cls }: { value: string; label: string; sub?: string; cls?: string }) {
  return (
    <div className="stat">
      <div className={`stat-value ${cls ?? ""}`}>{value}</div>
      <div className="stat-label">{label}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}
