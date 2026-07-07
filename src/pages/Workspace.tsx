import { useState } from "react";
import {
  useFleets,
  useWorkspaceActions,
  type WorkspaceOut,
  type FleetOut,
} from "../lib/workspace";

// Connect-repo + assign-fleet setup for ONE workspace. Owner/admin get the
// controls; members see read-only status. Used by the Workspace nav page and as
// the Overview onboarding state. The raw token is never shown — only last-4.
export function WorkspaceSetup({ ws, canManage }: { ws: WorkspaceOut; canManage: boolean }) {
  return (
    <div className="panelgrid">
      <RepoPanel ws={ws} canManage={canManage} />
      <FleetPanel ws={ws} canManage={canManage} />
    </div>
  );
}

function RepoPanel({ ws, canManage }: { ws: WorkspaceOut; canManage: boolean }) {
  const actions = useWorkspaceActions();
  const [repoSlug, setRepoSlug] = useState("");
  const [pat, setPat] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const c = ws.connection;

  async function connect(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      await actions.connectRepo(ws.id, repoSlug, pat);
      setPat("");
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card">
      <div className="card-title">Repository</div>
      {c.connected ? (
        <div>
          <div className="mono" style={{ fontSize: 15 }}>{ws.repo_slug}</div>
          <div className="muted small" style={{ marginTop: 4 }}>
            connected · token ••••{c.last4}
            {c.github_login ? ` · @${c.github_login}` : ""} · {c.provider_type}
          </div>
        </div>
      ) : (
        <div className="muted small">No repo connected.</div>
      )}

      {canManage && (
        <form onSubmit={connect} style={{ marginTop: 14 }}>
          <label className="authlabel">Repo (owner/name)</label>
          <input className="authinput mono" placeholder="acme/widget" required
            value={repoSlug} onChange={(e) => setRepoSlug(e.target.value)} />
          <label className="authlabel">
            Fine-grained PAT <span className="muted small">(contents/PRs/issues write)</span>
          </label>
          <input className="authinput mono" type="password" placeholder="github_pat_…" required
            value={pat} onChange={(e) => setPat(e.target.value)} />
          {err && <div className="autherr">{err}</div>}
          <button className="authbtn" disabled={busy} type="submit">
            {busy ? "Validating…" : c.connected ? "Re-connect (rotate token)" : "Connect repo"}
          </button>
          <div className="muted small" style={{ marginTop: 6 }}>
            The token is validated against GitHub, then encrypted at rest — we only ever
            show the last 4.
          </div>
        </form>
      )}
    </div>
  );
}

function FleetPanel({ ws, canManage }: { ws: WorkspaceOut; canManage: boolean }) {
  const fleets = useFleets();
  const actions = useWorkspaceActions();
  const [choice, setChoice] = useState<string>(ws.assigned_fleet?.id ?? "");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function assign(fleetId: string) {
    setErr(null);
    setBusy(true);
    try {
      await actions.assignFleet(ws.id, fleetId);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card">
      <div className="card-title">Preset fleet</div>
      {ws.assigned_fleet ? (
        <div>
          <div className="wsname">{ws.assigned_fleet.name}</div>
          <div className="muted small">{ws.assigned_fleet.description}</div>
          <span className="pill pill-accent" style={{ marginTop: 8, display: "inline-block" }}>
            {ws.assigned_fleet.tier}
          </span>
        </div>
      ) : (
        <div className="muted small">No fleet assigned.</div>
      )}

      {canManage && (
        <div style={{ marginTop: 14 }}>
          <label className="authlabel">Assign a fleet</label>
          <select className="authinput" value={choice} disabled={busy}
            onChange={(e) => { setChoice(e.target.value); if (e.target.value) assign(e.target.value); }}>
            <option value="" disabled>Choose a preset…</option>
            {(fleets.data ?? []).map((f: FleetOut) => (
              <option key={f.id} value={f.id}>{f.name} — {f.tier}</option>
            ))}
          </select>
          {err && <div className="autherr">{err}</div>}
        </div>
      )}
    </div>
  );
}
