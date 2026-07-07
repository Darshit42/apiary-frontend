# apiary-frontend

Read-only Apiary dashboard. **React + Vite + TypeScript.** Talks **only** to the
backend, via a **typed client generated from the backend's OpenAPI spec** — never to
the engine, never to a database, no hand-written API types.

A **sidebar dashboard** organized around one question — *which workspace/repo/fleet
am I looking at?* A prominent workspace/org switcher anchors everything, grouped nav
(Fleet · Activity · Analytics), and an identity-first per-workspace Overview.
Approvals/write-back are a later stage.

## Layout (IA)

- **Sidebar** (`components/Sidebar.tsx`): top workspace/org switcher (name + connected
  repo, dropdown to switch workspace or org); nav groups — Fleet (Overview, Workspace,
  Queue), Activity (Timeline, Pull Requests, Decisions, Attempts), Analytics (Metrics);
  user + role pill + Invite + Sign out pinned to the bottom.
- **Overview** (`pages/Overview.tsx`): the workspace name + connected repo + a live
  status pill (running / idle / stalled from `timers_firing` + working agents), a
  status banner, per-workspace stat cards, a Fleet Configuration panel, and a Run Info
  panel with the cost sparkline. Onboarding empty-state when no repo/fleet.
- Engine pages carry an identity **PageHeader** so the repo is always visible; Timeline
  is filterable/sortable; Analytics keeps the honest metric definitions verbatim.
  Everything re-scopes when you switch workspace/org.

## Workspace (Stage 4a)

The default **Workspace** tab shows the logged-in org's connected repo + assigned
preset fleet (org-scoped server-side, so only their own). Owner/admin can connect a
repo (repo slug + fine-grained PAT, validated + encrypted server-side) and pick a
preset fleet; members see it read-only. The raw token is never shown — only
connected / last-4 / login. Engine tabs stay disabled until a repo is connected and
a fleet assigned, so an org never sees data that isn't set up as theirs (an empty
onboarding state instead).

## Auth

The app is gated by `useMe` (`src/lib/auth.ts`): it calls `GET /api/v1/auth/me`, and
a 401 means logged out → the login/signup page (`src/pages/AuthPage.tsx`) renders
instead of the dashboard. The session is an **httpOnly cookie** the browser sends
automatically — the client (`src/api/client.ts`) sets `credentials: "include"`, and
the app never reads or stores a token. `AccountBar` provides a multi-org switcher,
the current role, an **Invite** action shown only to owner/admin (the backend
enforces it regardless), and sign-out. Public signup creates a new org (you become
owner) or, with an invite token, joins an existing org at the invited role.

> Dev note: the backend must allow this origin for credentialed CORS — run the dev
> server on `http://localhost:5173` (the backend's configured `frontend_origin`).

## Contract / codegen

`src/api/schema.d.ts` is **generated** from `../apiary-backend/openapi.json`:

```sh
npm run gen      # openapi-typescript ../apiary-backend/openapi.json -> src/api/schema.d.ts
```

`src/api/client.ts` wraps it with `openapi-fetch`, so every request is typed by the
spec. Regenerate whenever the backend contract changes.

## Run (dev)

```sh
npm install
npm run gen
cp .env.example .env          # VITE_API_BASE=http://localhost:8000

# with the backend (port 8000) and the engine export (port 8787) running:
npm run dev                   # http://localhost:5173
```

The metrics strip shows two cost numbers by design:
- **Cost / resolved · fully-loaded** — total spend ÷ resolved (the pricing number).
- **Cost / resolved · fleet-marginal** — fleet-attributable spend ÷ resolved (efficiency).

and **Fleet needs-human** is a *lower bound* (quarantined fleet issues; rejected-after-PR
is not modelled yet).
