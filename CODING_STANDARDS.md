# Coding Standards

## TypeScript (Backend & Frontend)

- `strict: true` is mandatory in both `backend/tsconfig.json` and `frontend/tsconfig.json`.
- Avoid `any`. Use `unknown` for untrusted external data and validate at the boundary. If an `any` is genuinely unavoidable, add a short inline comment explaining why.
- Use DTOs, interfaces, enums, and TypeScript utility types (`Partial`, `Pick`, `Omit`) cleanly to model API contracts and domain shapes.
- Never use `console.log` in shipped application code; use NestJS `Logger` on the backend.

## Backend (NestJS + Prisma + PostgreSQL)

- Keep domain logic organized strictly into the four required modules (`AuthModule`, `UsersModule`, `CategoriesModule`, `TransactionsModule`), plus `PrismaModule` and `common/`.
- Avoid over-engineering: no DDD layers, CQRS, Event Sourcing, microservices, message queues, or decorative decorators.
- Validate all incoming payloads and query parameters via DTOs (`class-validator` + `class-transformer`) and a global `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`.
- Standardize HTTP responses via the global response interceptor (`{ data }` and `{ data, meta }`) and handle errors consistently via the global exception filter.
- Use consistent REST status codes: `200` (OK), `201` (Created), `204` (No Content) or `200` on delete, `400` (Validation), `401` (Unauthorized), `404` (Not Found / cross-user isolation), `409` (Conflict: duplicate email, duplicate category name, deleting category with transactions).
- Enforce multi-user isolation in every protected query and mutation by scoping with the authenticated `userId`.
- Store monetary values in PostgreSQL `Decimal(12, 2)` and convert cleanly to `number` at the serialization boundary.
- Compute all `DashboardSummary` indicators in PostgreSQL via Prisma aggregation/grouping, never in the frontend.

## Frontend (React 18 + TypeScript)

- Functional components and hooks only; zero class components.
- Keep every React component under 150 lines; split larger views into focused subcomponents or custom hooks.
- State management: TanStack Query for server state + Auth Context for session state.
- Centralize HTTP calls through the Axios client with Bearer token injection and normalized error extraction.
- Always surface visual feedback for loading states, API errors, and successful actions.

## Testing & Verification (TDD)

- Follow Red → Green vertical slices at the agreed seams:
  1. **API HTTP Seam**: NestJS + Supertest against real PostgreSQL test database (`gestaofinanceira_test`), asserting external HTTP contracts, status codes, validation, isolation, and DB calculations.
  2. **Frontend UI Seam**: Vitest + Testing Library for critical user flows + real running app smoke check.
- Never write tautological tests or couple tests to internal private methods.
