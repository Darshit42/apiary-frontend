import { useEvents } from "../lib/queries";
import { AsyncBlock, EventPill } from "../components/ui";

// "What happened while I was gone" — the chronological lifecycle feed.
export function Activity() {
  const q = useEvents();
  return (
    <AsyncBlock query={q}>
      {(events) => (
        <table className="grid">
          <thead>
            <tr><th>When (UTC)</th><th>Event</th><th>Agent</th><th>Issue</th><th>Detail</th></tr>
          </thead>
          <tbody>
            {events.map((e, i) => (
              <tr key={i}>
                <td className="muted mono small">{e.ts}</td>
                <td><EventPill kind={e.kind} /></td>
                <td>{e.agent_id ?? "—"}</td>
                <td>{e.issue_number != null ? `#${e.issue_number}` : "—"}</td>
                <td className="small">{e.detail ?? ""}</td>
              </tr>
            ))}
            {events.length === 0 && <tr><td colSpan={5} className="muted">No events yet.</td></tr>}
          </tbody>
        </table>
      )}
    </AsyncBlock>
  );
}
