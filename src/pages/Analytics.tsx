import { MetricsStrip } from "../components/MetricsStrip";
import { RunHealthStrip } from "../components/RunHealthStrip";
import { CostTrend } from "../components/CostTrend";

// Analytics: the honest metric definitions, gathered on one page. Labels are kept
// exactly (zero-touch over fleet-handled, the two cost figures, needs-human lower
// bound) — this is a placement change, not a data change.
export function Analytics() {
  return (
    <div>
      <div className="section-title">Outcome & cost</div>
      <MetricsStrip />
      <div className="section-title">Run health</div>
      <RunHealthStrip />
      <div className="section-title">Cost over run</div>
      <CostTrend />
    </div>
  );
}
