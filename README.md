# apiary-frontend

Read-only Apiary dashboard. **React + Vite + TypeScript.** Talks **only** to the
backend, via a **typed client generated from the backend's OpenAPI spec** — never to
the engine, never to a database, no hand-written API types.

Pages for **Fleet · Queue · Decisions · Attempts** + a top metrics strip, behind
**session auth**. Approvals/write-back are a later stage.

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
