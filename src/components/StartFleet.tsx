import { useState } from "react";
import type { WorkspaceOut } from "../lib/workspace";
import { useWorkspaceActions, useFleetStatus } from "../lib/workspace";

// Start-fleet control: owner/admin only, shown when the workspace is ready
// (repo connected + fleet assigned). Confirms before running because it spends
// tokens and opens real PRs. The backend enforces the role regardless.
export function StartFleet({ ws }: { ws: WorkspaceOut }) {
  const actions = useWorkspaceActions();
  const status = useFleetStatus(ws.id);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const running = status.data?.running;

  async function start() {
    setBusy(true);
    setErr(null);
    try {
      const r = await actions.runFleet(ws.id);
      if (!r?.started) setMsg(r?.detail ?? "A run is already in progress.");
      else if (r.dispatched === 0)
        setMsg(`Scanned ${r.scanned} issue${r.scanned === 1 ? "" : "s"} — nothing to dispatch (none fleet-routable or all already handled).`);
      else setMsg(`Dispatched ${r.dispatched} of ${r.scanned} scanned issue${r.scanned === 1 ? "" : "s"} — watch Fix Jobs.`);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button className="btn-fleet" disabled={running || busy}
        onClick={() => { setMsg(null); setErr(null); setOpen(true); }}>
        {running ? "● Fleet running…" : "Start Fleet"}
      </button>

      {open && (
        <div className="modalback" onClick={() => setOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="brand" style={{ fontSize: 16, marginBottom: 8 }}>Start the fleet?</div>
            <p className="muted small" style={{ marginBottom: 12 }}>
              The fleet will scan open issues on <span className="mono">{ws.repo_slug}</span>,
              run Claude agents on the auto-fixable ones in isolated sandboxes, run their
              tests, and open <b>PRs for your review</b>. It never merges. This spends tokens.
            </p>
            {msg && <div className="small" style={{ color: "var(--good)", marginBottom: 10 }}>{msg}</div>}
            {err && <div className="autherr" style={{ marginBottom: 10 }}>{err}</div>}
            <div className="row" style={{ justifyContent: "flex-end", gap: 8 }}>
              <button className="iconbtn" onClick={() => setOpen(false)}>
                {msg ? "Close" : "Cancel"}
              </button>
              {!msg && (
                <button className="btn-fleet" disabled={busy} onClick={start}>
                  {busy ? "Starting…" : "Run fleet now"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
