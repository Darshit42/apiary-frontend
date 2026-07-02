import { useRunHealth } from "../lib/queries";
import { AsyncBlock } from "./ui";

function Signal({ label, value, bad }: { label: string; value: string; bad: boolean }) {
  return (
    <div className="stat">
      <div className="stat-value" style={{ color: bad ? "var(--escalate)" : "var(--fg)" }}>{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

export function RunHealthStrip() {
  const q = useRunHealth();
  return (
    <div className="runhealth">
      <AsyncBlock query={q}>
        {(r) => (
          <>
            <div className={r.ok ? "verdict verdict-ok" : "verdict verdict-bad"}>
              {r.ok ? "RUN HEALTHY" : "NEEDS ATTENTION"}
            </div>
            <div className="strip">
              <Signal label="Timers firing" value={r.timers_firing ? "yes" : "STALLED"} bad={!r.timers_firing} />
              <Signal label="Failed deliveries" value={String(r.fail_to_start)} bad={r.fail_to_start > 0} />
              <Signal label="Unresolved stalls" value={String(r.unresolved_stalls)} bad={r.unresolved_stalls > 0} />
              <Signal
                label="GitHub rate"
                value={r.rate.remaining != null ? `${r.rate.remaining}/${r.rate.limit ?? "?"}` : "n/a"}
                bad={!r.rate.healthy}
              />
            </div>
          </>
        )}
      </AsyncBlock>
    </div>
  );
}
