import { useState } from "react";
import { useMe } from "../lib/auth";
import {
  useWorkspaces,
  useFleets,
  useWorkspaceActions,
  type WorkspaceOut,
  type FleetOut,
} from "../lib/workspace";

// Org-scoped workspace view: connected repo + assigned fleet, with connect/assign
// controls for owner/admin and a read-only view for members. Empty/onboarding
// state when the org hasn't connected a repo yet.
export function Workspace() {
  const me = useMe();
  const ws = useWorkspaces();
  const current = me.data?.memberships.find((m) => m.org_id === me.data?.current_org_id);
  const role = current?.role ?? "member";
  const canManage = role === "owner" || role === "admin";

  if (ws.isLoading) return <div className="pad muted">Loading workspace…</div>;
  if (ws.error) return <div className="pad error">Could not load workspace.</div>;
  const workspaces = ws.data ?? [];
  if (workspaces.length === 0) return <div className="pad muted">No workspace yet.</div>;

  return (
    <div className="pad">
      {workspaces.map((w) => (
        <WorkspaceCard key={w.id} ws={w} canManage={canManage} />
      ))}
    </div>
  );
}

function WorkspaceCard({ ws, canManage }: { ws: WorkspaceOut; canManage: boolean }) {
  const connected = ws.connection.connected;
  const hasFleet = !!ws.assigned_fleet;
  const onboarding = !connected || !hasFleet;

  return (
    <div className="wscard">
      <div className="wshead">
        <div>
          <div className="wsname">{ws.name}</div>
          <div className="muted small">workspace · {ws.slug}</div>
        </div>
        {onboarding && <span className="pill pill-warn">setup incomplete</span>}
        {!onboarding && <span className="pill pill-fleet">ready</span>}
      </div>

      {onboarding && (
        <div className="muted small" style={{ margin: "6px 0 14px" }}>
          {!canManage
            ? "This workspace isn't fully set up yet. Ask an owner or admin to connect a repo and assign a fleet."
            : "Connect a GitHub repo and assign a preset fleet to start."}
        </div>
      )}

      <div className="wsgrid">
        <RepoPanel ws={ws} canManage={canManage} />
        <FleetPanel ws={ws} canManage={canManage} />
      </div>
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
    <div className="panel">
      <div className="paneltitle">Repository</div>
      {c.connected ? (
        <div>
          <div className="mono">{ws.repo_slug}</div>
          <div className="muted small" style={{ marginTop: 4 }}>
            connected · token ••••{c.last4}
            {c.github_login ? ` · @${c.github_login}` : ""} · {c.provider_type}
          </div>
          {canManage && (
            <div className="muted small" style={{ marginTop: 8 }}>
              Re-connect below to rotate the token.
            </div>
          )}
        </div>
      ) : (
        <div className="muted small">No repo connected.</div>
      )}

      {canManage && (
        <form onSubmit={connect} style={{ marginTop: 12 }}>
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
            {busy ? "Validating…" : c.connected ? "Re-connect" : "Connect repo"}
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
    <div className="panel">
      <div className="paneltitle">Preset fleet</div>
      {ws.assigned_fleet ? (
        <div>
          <div className="wsname" style={{ fontSize: 15 }}>{ws.assigned_fleet.name}</div>
          <div className="muted small">{ws.assigned_fleet.description}</div>
          <span className="pill pill-muted" style={{ marginTop: 6, display: "inline-block" }}>
            {ws.assigned_fleet.tier}
          </span>
        </div>
      ) : (
        <div className="muted small">No fleet assigned.</div>
      )}

      {canManage && (
        <div style={{ marginTop: 12 }}>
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
