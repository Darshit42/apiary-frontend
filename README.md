# apiary-frontend

Read-only Apiary dashboard. **React + Vite + TypeScript.** Talks **only** to the
backend, via a **typed client generated from the backend's OpenAPI spec** — never to
the engine, never to a database, no hand-written API types.

Read-only slice: pages for **Fleet · Queue · Decisions · Attempts** + a top metrics
strip. Auth is stubbed (identity from `/api/v1/context`); approvals/write-back are a
later stage.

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
