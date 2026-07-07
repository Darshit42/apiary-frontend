import { useState } from "react";
import { useEvents } from "../lib/queries";
import { AsyncBlock, EventPill } from "../components/ui";

// The lifecycle feed as a proper table page: text filter, event-kind filter, and
// newest/oldest sort. Same data + pills as before, just organized.
export function Timeline() {
  const q = useEvents();
  const [text, setText] = useState("");
  const [kind, setKind] = useState("all");
  const [newest, setNewest] = useState(true);

  return (
    <AsyncBlock query={q}>
      {(events) => {
        const kinds = Array.from(new Set(events.map((e) => e.kind))).sort();
        const filtered = events
          .filter((e) => kind === "all" || e.kind === kind)
          .filter((e) => {
            if (!text) return true;
            const hay = `${e.kind} ${e.agent_id ?? ""} ${e.issue_number ?? ""} ${e.detail ?? ""}`.toLowerCase();
            return hay.includes(text.toLowerCase());
          });
        const sorted = newest ? filtered : [...filtered].reverse();
        return (
          <div className="tablewrap">
            <div className="tabletools">
              <input placeholder="Filter events…" value={text} onChange={(e) => setText(e.target.value)} />
              <select value={kind} onChange={(e) => setKind(e.target.value)}>
                <option value="all">All kinds ({events.length})</option>
                {kinds.map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
              <div className="spacer" />
              <span className="muted small">{sorted.length} shown</span>
            </div>
            <table className="grid">
              <thead>
                <tr>
                  <th className="sortable" onClick={() => setNewest((v) => !v)}>
                    When (UTC) {newest ? "↓" : "↑"}
                  </th>
                  <th>Event</th><th>Agent</th><th>Issue</th><th>Detail</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((e, i) => (
                  <tr key={i}>
                    <td className="muted mono small">{e.ts}</td>
                    <td><EventPill kind={e.kind} /></td>
                    <td>{e.agent_id ?? "—"}</td>
                    <td>{e.issue_number != null ? `#${e.issue_number}` : "—"}</td>
                    <td className="small">{e.detail ?? ""}</td>
                  </tr>
                ))}
                {sorted.length === 0 && <tr className="emptyrow"><td colSpan={5}>No matching events.</td></tr>}
              </tbody>
            </table>
          </div>
        );
      }}
    </AsyncBlock>
  );
}
