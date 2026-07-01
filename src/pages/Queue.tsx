import { useQueue } from "../lib/queries";
import { AsyncBlock, Pill } from "../components/ui";

export function Queue() {
  const q = useQueue();
  return (
    <AsyncBlock query={q}>
      {(issues) => (
        <table className="grid">
          <thead>
            <tr><th>#</th><th>Title</th><th>Route</th><th>Status</th><th>Category</th><th>Conf.</th><th>Flags</th></tr>
          </thead>
          <tbody>
            {issues.map((i) => (
              <tr key={i.number}>
                <td>{i.url ? <a href={i.url} target="_blank" rel="noreferrer">#{i.number}</a> : `#${i.number}`}</td>
                <td>{i.title}</td>
                <td><Pill kind="route" value={i.route} /></td>
                <td className="muted">{i.decision_status ?? "—"}</td>
                <td>{i.category ?? "—"}</td>
                <td>{i.confidence?.toFixed(2) ?? "—"}</td>
                <td>
                  {i.quarantined ? <span className="pill pill-escalate" title={i.quarantine_reason ?? ""}>quarantined</span> : null}
                  {i.blocked_reason ? <span className="pill pill-warn" title={i.blocked_reason}>deferred</span> : null}
                  {i.low_confidence_review ? <span className="pill pill-warn">low-conf</span> : null}
                </td>
              </tr>
            ))}
            {issues.length === 0 && <tr><td colSpan={7} className="muted">Queue empty.</td></tr>}
          </tbody>
        </table>
      )}
    </AsyncBlock>
  );
}
