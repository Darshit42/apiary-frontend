import { useState } from "react";
import { MetricsStrip } from "./components/MetricsStrip";
import { RunHealthStrip } from "./components/RunHealthStrip";
import { CostTrend } from "./components/CostTrend";
import { Fleet } from "./pages/Fleet";
import { Queue } from "./pages/Queue";
import { Decisions } from "./pages/Decisions";
import { Attempts } from "./pages/Attempts";
import { Activity } from "./pages/Activity";
import { useContext_, useHealth } from "./lib/queries";

const TABS = ["Fleet", "Activity", "Queue", "Decisions", "Attempts"] as const;
type Tab = (typeof TABS)[number];

function HeaderBar() {
  // AUTH SEAM: identity comes from /context (a stub dev user today). When auth
  // lands, this is where the signed-in user/workspace switcher goes.
  const ctx = useContext_();
  const health = useHealth();
  const engineOk = health.data?.engine_reachable;
  return (
    <header className="topbar">
      <div className="brand">🐝 Apiary <span className="muted small">dashboard · read-only</span></div>
      <div className="who">
        <span className={engineOk ? "dot dot-ok" : "dot dot-bad"} />
        <span className="muted small">engine {engineOk ? "online" : "offline"}</span>
        {ctx.data && (
          <span className="muted small"> · {ctx.data.workspace_name} · {ctx.data.user_email}</span>
        )}
      </div>
    </header>
  );
}

export default function App() {
  const [tab, setTab] = useState<Tab>("Queue");
  return (
    <div className="app">
      <HeaderBar />
      <RunHealthStrip />
      <MetricsStrip />
      <CostTrend />
      <nav className="tabs">
        {TABS.map((t) => (
          <button key={t} className={t === tab ? "tab tab-active" : "tab"} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </nav>
      <main className="content">
        {tab === "Fleet" && <Fleet />}
        {tab === "Activity" && <Activity />}
        {tab === "Queue" && <Queue />}
        {tab === "Decisions" && <Decisions />}
        {tab === "Attempts" && <Attempts />}
      </main>
      <footer className="foot muted small">
        Read-only. Approvals / write-back are a later stage. Frontend → backend only.
      </footer>
    </div>
  );
}
