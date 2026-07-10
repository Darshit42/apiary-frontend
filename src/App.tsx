import { useEffect, useState } from "react";
import { Sidebar, type View } from "./components/Sidebar";
import { PageHeader } from "./components/PageHeader";
import { Overview } from "./pages/Overview";
import { WorkspaceSetup } from "./pages/Workspace";
import { Timeline } from "./pages/Timeline";
import { Jobs } from "./pages/Jobs";
import { PullRequests } from "./pages/PullRequests";
import { Analytics } from "./pages/Analytics";
import { Queue } from "./pages/Queue";
import { Decisions } from "./pages/Decisions";
import { Attempts } from "./pages/Attempts";
import { Fleet } from "./pages/Fleet";
import { AuthPage } from "./pages/AuthPage";
import { useHealth } from "./lib/queries";
import { useMe } from "./lib/auth";
import { useWorkspaces, type WorkspaceOut } from "./lib/workspace";
import type { Me } from "./api/client";

function Shell({ me }: { me: Me }) {
  const ws = useWorkspaces();
  const health = useHealth();
  const [view, setView] = useState<View>("overview");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const workspaces = ws.data ?? [];
  const selected = workspaces.find((w) => w.id === selectedId) ?? workspaces[0];

  // Keep selection valid as workspaces load / the org switches.
  useEffect(() => {
    if (selected && selected.id !== selectedId) setSelectedId(selected.id);
  }, [selected?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const current = me.memberships.find((m) => m.org_id === me.current_org_id) ?? me.memberships[0];
  const role = current?.role ?? "member";
  const canManage = role === "owner" || role === "admin";
  const ready = !!(selected?.connection.connected && selected?.assigned_fleet);

  // If the active view needs a ready workspace but we aren't ready, fall back.
  const engineViews: View[] = ["jobs", "queue", "timeline", "pulls", "decisions", "attempts", "metrics"];
  const effectiveView = engineViews.includes(view) && !ready ? "overview" : view;

  return (
    <div className="layout">
      <Sidebar
        me={me} workspaces={workspaces} selected={selected}
        onSelectWorkspace={setSelectedId}
        view={view} setView={setView} ready={ready}
        engineOnline={!!health.data?.engine_reachable}
      />
      <main className="main">
        {selected
          ? <Main view={effectiveView} ws={selected} canManage={canManage} />
          : <NoWorkspace />}
      </main>
    </div>
  );
}

function Main({ view, ws, canManage }: { view: View; ws: WorkspaceOut; canManage: boolean }) {
  switch (view) {
    case "overview":
      return <Overview ws={ws} canManage={canManage} />;
    case "workspace":
      return (
        <>
          <PageHeader crumb="Fleet / Workspace" title="Workspace configuration" ws={ws} />
          <WorkspaceSetup ws={ws} canManage={canManage} />
        </>
      );
    case "jobs":
      return (<><PageHeader crumb="Fleet / Fix Jobs" title="Fix jobs" ws={ws} /><Jobs ws={ws} canManage={canManage} /></>);
    case "queue":
      return (<><PageHeader crumb="Fleet / Queue" title="Issue queue" ws={ws} /><div className="tablewrap"><Queue /></div></>);
    case "timeline":
      return (<><PageHeader crumb="Activity / Timeline" title="Activity timeline" ws={ws} /><Timeline /></>);
    case "pulls":
      return (<><PageHeader crumb="Activity / Pull Requests" title="Pull requests" ws={ws} /><PullRequests /></>);
    case "decisions":
      return (<><PageHeader crumb="Activity / Decisions" title="Decision log" ws={ws} /><div className="tablewrap"><Decisions /></div></>);
    case "attempts":
      return (<><PageHeader crumb="Activity / Attempts" title="Fix attempts" ws={ws} /><div className="tablewrap"><Attempts /></div></>);
    case "metrics":
      return (<><PageHeader crumb="Analytics / Metrics" title="Metrics" ws={ws} live={false} /><Analytics /><div className="section-title">Fleet agents</div><div className="tablewrap"><Fleet /></div></>);
  }
}

function NoWorkspace() {
  return (
    <div className="empty" style={{ marginTop: 40 }}>
      <h2>No workspace in this organization</h2>
      <p>This org has no workspace yet. A workspace is created automatically on signup — if you're seeing this, contact support.</p>
    </div>
  );
}

// AuthGate: unauthenticated visitors get login/signup; the dashboard mounts only
// for a live session. useMe is the gate (a 401 -> null -> AuthPage).
export default function App() {
  const me = useMe();
  if (me.isLoading) {
    return <div className="pad muted">Loading…</div>;
  }
  if (!me.data) return <AuthPage />;
  return <Shell me={me.data} />;
}
