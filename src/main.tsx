import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import "./styles.css";
import { initTheme } from "./lib/theme";

initTheme();   // apply saved (or default dark) theme before first paint

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      // Real-time feel: refetch when the tab/window regains focus and when a
      // view mounts. Per-hook refetchInterval (see lib/queries.ts) drives live
      // polling; the heavy Metrics view opts out and refreshes on focus/manual.
      refetchOnWindowFocus: true,
      staleTime: 2_000,
    },
  },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </React.StrictMode>,
);
