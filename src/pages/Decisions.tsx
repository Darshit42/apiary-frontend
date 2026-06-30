import { useDecisions } from "../lib/queries";
import { AsyncBlock, Pill } from "../components/ui";

export function Decisions() {
  const q = useDecisions();
  return (
    <AsyncBlock query={q}>
      {(decisions) => (
        <table className="grid">
          <thead>
            <tr><th>#</th><th>Gates</th><th>Route</th><th>Category</th><th>Conf.</th><th>Inputs / reasons</th><th>Decided</th></tr>
          </thead>
          <tbody>
            {decisions.map((d, idx) => (
              <tr key={`${d.issue_number}-${idx}`} className={d.superseded ? "dim" : ""}>
                <td>#{d.issue_number}</td>
                <td>{d.gates_passed ? <span className="pill pill-fleet">passed</span> : <span className="pill pill-escalate">gated</span>}</td>
                <td><Pill kind="route" value={d.route} /></td>
                <td>{d.category ?? "—"}</td>
                <td>{d.confidence?.toFixed(3) ?? "—"}</td>
                <td className="mono small">
                  {d.confidence_inputs ? <div>{JSON.stringify(d.confidence_inputs)}</div> : null}
                  {Array.isArray(d.reasons) && d.reasons.length > 0 ? (
                    <div className="muted">{d.reasons.map((r) => String(r)).join(" · ")}</div>
                  ) : null}
                  {Array.isArray(d.tripped_gates) && d.tripped_gates.length > 0 ? (
                    <div className="error">{d.tripped_gates.map((g) => JSON.stringify(g)).join(" · ")}</div>
                  ) : null}
                </td>
                <td className="muted">{d.decided_at ?? "—"}</td>
              </tr>
            ))}
            {decisions.length === 0 && <tr><td colSpan={7} className="muted">No decisions logged.</td></tr>}
          </tbody>
        </table>
      )}
    </AsyncBlock>
  );
}
