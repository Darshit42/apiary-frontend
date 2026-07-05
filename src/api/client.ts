// Typed client GENERATED from the backend OpenAPI spec. We never hand-write API
// types: `schema.d.ts` is produced by `npm run gen` (openapi-typescript) from
// ../apiary-backend/openapi.json. The frontend talks ONLY to the backend.
import createClient from "openapi-fetch";
import type { components, paths } from "./schema";

const baseUrl =
  (import.meta.env.VITE_API_BASE as string | undefined) ?? "http://localhost:8000";

// `credentials: "include"` sends the httpOnly session cookie on every request
// (cross-origin in dev: frontend :5173 -> backend :8000). The backend CORS
// allows credentials for exactly this origin.
export const api = createClient<paths>({ baseUrl, credentials: "include" });

// Convenience aliases for the generated response models.
export type Metrics = components["schemas"]["Metrics"];
export type Agent = components["schemas"]["Agent"];
export type QueueIssue = components["schemas"]["QueueIssue"];
export type Decision = components["schemas"]["Decision"];
export type Attempt = components["schemas"]["Attempt"];
export type Health = components["schemas"]["Health"];
export type WorkspaceContext = components["schemas"]["WorkspaceContext"];
export type Me = components["schemas"]["MeOut"];
export type MembershipOut = components["schemas"]["MembershipOut"];
