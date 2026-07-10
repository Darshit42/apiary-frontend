import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

// Manual refresh — refetches whatever queries are currently active. Used for the
// heavy Metrics/Analytics view (which doesn't auto-poll) and offered on every
// page for an immediate on-demand pull.
export function RefreshButton({ label = "Refresh" }: { label?: string }) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);

  async function refresh() {
    setBusy(true);
    try {
      await qc.invalidateQueries();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button className="iconbtn" onClick={refresh} disabled={busy} title="Refresh now">
      <span className={busy ? "spin" : ""} style={{ display: "inline-block" }}>↻</span> {label}
    </button>
  );
}
