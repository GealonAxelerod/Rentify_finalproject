# Rentify Rental API Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace demo-only customer catalog, authentication, and rental booking behavior with a small .NET API backed by RentifyDB, without deleting or altering legacy users/listings data.

**Architecture:** Add an ASP.NET Core Minimal API under `api/Rentify.Api`, using EF Core SQL Server. Map the verified legacy listings and users tables, and keep new booking/credential tables plus migration history under `rentify_api`. Use secure HTTP-only cookie authentication behind a same-origin Vite `/api` proxy; keep the frontend's explicit demo mode available.

**Tech Stack:** .NET 10 LTS, ASP.NET Core Minimal APIs, EF Core SQL Server, xUnit, `Microsoft.AspNetCore.Mvc.Testing`, React 19, Vite 8, Node's built-in test runner.

**Spec:** [docs/superpowers/specs/2026-12-01-rental-api-design.md](../specs/2026-12-01-rental-api-design.md)

## Global Constraints

- Preserve existing users/listings tables and data. Add only missing API-owned tables, with EF Core migrations isolated from existing tables.
- Do not create duplicate listings or user catalogs when existing tables can be mapped.
- Do not let clients choose booking owner/renter IDs, authoritative prices, fees, insurance amounts, totals, or final status.
- Do not silently fall back to a fake successful booking when the API is unavailable.
- Do not run destructive migrations or alter legacy tables before inspecting their schema and confirming a safe mapping.
- Real payment collection, refunds, and payment-provider integration are out of scope. The selected method is stored only; no charge is made.
- Treat rental dates as calendar dates with an exclusive checkout date, and calculate the duration as the day difference.
- Match current payment rules: e-wallets add 10% service fee and 8% damage insurance; COD adds no service fee and 5% damage insurance.
- Keep secrets out of source control; never inspect or expose `.env.local`.
- If the existing user schema cannot safely support account registration/linkage, stop before schema changes and ask for a decision.
- Do not apply migrations to the existing RentifyDB until their generated SQL has been reviewed and the target schema is confirmed.

## Review Focus

- **Legacy schema safety:** only API-owned tables/history may be created; pin this in the generated migration-script test in Task 2 and require a read-only schema preflight.
- **Account identity and authorization:** request bodies cannot impersonate another renter; pin in auth/booking endpoint tests in Tasks 3–4.
- **Date-only boundaries and timezone shifts:** selected calendar dates remain unchanged and checkout is exclusive; pin in Task 5's date-format tests and Task 4's overlap tests.
- **Client price tampering and rounding:** totals come from stored listing prices and exact fee rules; pin in Task 4's pricing tests.
- **Overlapping/concurrent and batch bookings:** conflicting reservations cannot both persist and a failed cart does not partially book; pin in Task 4's SQL Server integration tests.

---

## File Map

| File | Responsibility |
|---|---|
| `api/Rentify.Api/Program.cs` | Minimal API composition, authentication, middleware, health and route registration |
| `api/Rentify.Api/Data/RentifyDbContext.cs` | EF Core schema/history configuration and entity sets |
| `api/Rentify.Api/Data/Entities/` | Legacy listing/user mappings and API-owned credential/rental entities |
| `api/Rentify.Api/Data/Migrations/` | EF Core migrations limited to `rentify_api` objects |
| `api/Rentify.Api/Endpoints/` | Catalog, auth, and rental route groups |
| `api/Rentify.Api/Services/` | Booking pricing, availability, and persistence transaction |
| `api/Rentify.Api.Tests/` | API contract, mapping, pricing, and SQL Server integration tests |
| `api/scripts/inspect-rentify-schema.sql` | Read-only metadata query used before mapping legacy tables |
| `frontend/src/lib/api.js` | Demo/network API selection and same-origin requests |
| `frontend/src/lib/calendarDate.js` | Local calendar date serialization for rental form dates |
| `frontend/src/contexts/AppContext.jsx` | Customer session restoration, catalog/rental loading, and logout |
| `frontend/src/pages/customerpages/Reserve.jsx` | Single-item reservation using canonical server result |
| `frontend/src/pages/customerpages/Checkout.jsx` | Atomic multi-item booking request and success/error handling |
| `frontend/vite.config.js` | Development proxy from `/api` to the .NET API |
| `README.md` | API setup, local database configuration, demo/live modes, and verification |

## Task 1: Scaffold the Minimal API and Establish a Testable Health Endpoint

**Files:**
- Create: `api/Rentify.Api/Rentify.Api.csproj`
- Create: `api/Rentify.Api/Program.cs`
- Create: `api/Rentify.Api.Tests/Rentify.Api.Tests.csproj`
- Create: `api/Rentify.Api.Tests/HealthEndpointTests.cs`

**Interfaces:**
- Produces `GET /health` returning HTTP 200 with `{ "status": "ok" }`; this endpoint does not require the database.
- Targets `net10.0`; keep API configuration environment-based and do not add real credentials to tracked files.

- [ ] **Step 1: Write the failing health test**

Add `HealthEndpointTests.GetHealth_ReturnsOkWithoutDatabase` using `WebApplicationFactory<Program>`. Assert status 200 and JSON `{ status: "ok" }`.

- [ ] **Step 2: Run the test and verify it fails**

Run: `dotnet test api/Rentify.Api.Tests/Rentify.Api.Tests.csproj --filter FullyQualifiedName~GetHealth_ReturnsOkWithoutDatabase`
Expected: FAIL because the API project/endpoint is not implemented.

- [ ] **Step 3: Scaffold the API and test projects**

Create the two projects and add only required packages: ASP.NET Core testing, xUnit, and the test SDK. Expose `Program` to the test assembly. Do not add a solution file because the repository ignores `*.sln`.

- [ ] **Step 4: Implement the health endpoint and run the test**

Add the `/health` route without resolving `RentifyDbContext`. Run the filtered test and expect PASS.

- [ ] **Step 5: Commit the scaffold**

```text
feat(api): scaffold minimal API and health endpoint
Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>
```

## Task 2: Inspect Legacy Metadata and Add Isolated EF Core Persistence

**Files:**
- Create: `api/scripts/inspect-rentify-schema.sql`
- Create: `api/Rentify.Api/Data/RentifyDbContext.cs`
- Create: `api/Rentify.Api/Data/Entities/LegacyListing.cs`
- Create: `api/Rentify.Api/Data/Entities/LegacyUser.cs`
- Create: `api/Rentify.Api/Data/Entities/CustomerCredential.cs`
- Create: `api/Rentify.Api/Data/Entities/RentalBooking.cs`
- Create: `api/Rentify.Api.Tests/Data/LegacyMappingTests.cs`
- Create: `api/Rentify.Api.Tests/Data/MigrationSafetyTests.cs`
- Create: `api/Rentify.Api/Data/Migrations/` (generated by EF tooling)
- Modify: `api/Rentify.Api/Rentify.Api.csproj`

**Interfaces:**
- `RentifyDbContext` maps actual legacy listing/user table names and key types discovered by the read-only preflight; it owns `CustomerCredentials` and `RentalBookings` in `rentify_api`.
- Configure EF migration history as `rentify_api.__EFMigrationsHistory`.
- `RentalBooking` stores the renter ID, listing ID, `DateOnly` start/end dates, status, payment method, subtotal, service fee, damage insurance, total, and creation timestamp using types compatible with verified legacy keys.

- [ ] **Step 1: Add a read-only schema inspection script**

Query SQL Server system metadata for table names, columns, primary/foreign keys, and indexes only; do not query or print customer row contents. Run against the configured RentifyDB connection. If no connection or safe legacy user/listing mapping is available, stop here and ask for schema metadata/decision; do not guess or migrate.

- [ ] **Step 2: Write failing mapping and migration-safety tests**

Add `LegacyMappingTests.LegacyEntities_MapToVerifiedTablesAndKeys` for the actual verified names/types. Add `MigrationSafetyTests.GeneratedMigration_ChangesOnlyRentifyApiSchema` to assert the generated SQL creates `rentify_api` tables/history and contains no `DROP` or `ALTER` for any legacy table.

- [ ] **Step 3: Run the mapping/migration tests and verify they fail**

Run: `dotnet test api/Rentify.Api.Tests/Rentify.Api.Tests.csproj --filter FullyQualifiedName~LegacyMappingTests|FullyQualifiedName~MigrationSafetyTests`
Expected: FAIL because the context and entities do not exist.

- [ ] **Step 4: Implement the schema mapping and API-owned entities**

Use the inspected database names and types. Map legacy entities explicitly to their existing schema/table; set the API-owned default schema and migration-history schema to `rentify_api`. Configure decimal columns to precision `(18,2)`, unique normalized credential email, and only foreign keys supported by verified legacy keys. Never create parallel listing/user tables.

- [ ] **Step 5: Generate and verify the migration without applying it**

Generate the first EF Core migration, generate its SQL script, and run both tests. Review the SQL to confirm it touches only `rentify_api` objects and references legacy tables without altering them. Do not apply it to RentifyDB yet.

- [ ] **Step 6: Commit persistence mapping and migration**

```text
feat(api): map legacy Rentify tables and add owned schema
Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>
```

## Task 3: Implement Catalog and Customer Authentication

**Files:**
- Create: `api/Rentify.Api/Endpoints/CatalogEndpoints.cs`
- Create: `api/Rentify.Api/Endpoints/AuthEndpoints.cs`
- Create: `api/Rentify.Api/Contracts/ItemResponse.cs`
- Create: `api/Rentify.Api/Contracts/CustomerResponse.cs`
- Create: `api/Rentify.Api.Tests/Endpoints/CatalogEndpointTests.cs`
- Create: `api/Rentify.Api.Tests/Endpoints/AuthEndpointTests.cs`
- Modify: `api/Rentify.Api/Program.cs`
- Modify: `api/Rentify.Api/Rentify.Api.csproj`

**Interfaces:**
- Catalog: `GET /api/items` and `GET /api/items/{id:int}` return listing DTOs with the fields the current UI uses; absent optional legacy fields are not fabricated as real data.
- Auth: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, and `GET /api/auth/csrf`.
- Authenticated customer profile response: `{ "user": { "id": ..., "name": ..., "email": ..., "location": ..., "avatar": ... } }`; never return password hashes.
- Use ASP.NET Core cookie authentication with HttpOnly cookies and antiforgery tokens for state-changing requests. Existing users without a safely verifiable credential must not be silently claimed by matching email alone.

- [ ] **Step 1: Write failing catalog/auth tests**

Add tests asserting catalog list/detail behavior, missing item returns 404, registration validates required fields, duplicate email returns 409, password is never returned, valid login sets an HttpOnly cookie, invalid login is rejected, `/api/auth/me` requires a session, and logout clears it. Add a test that an existing legacy email with no verified credential cannot be claimed by registration.

- [ ] **Step 2: Run endpoint tests and verify they fail**

Run: `dotnet test api/Rentify.Api.Tests/Rentify.Api.Tests.csproj --filter FullyQualifiedName~CatalogEndpointTests|FullyQualifiedName~AuthEndpointTests`
Expected: FAIL because the routes and DTOs are not implemented.

- [ ] **Step 3: Implement catalog DTO mapping and routes**

Read through `RentifyDbContext`; map only verified persisted values into `ItemResponse`. Return 404 for an unknown listing and do not return sample/mock data from the API.

- [ ] **Step 4: Implement registration, login, session, and logout**

Use ASP.NET Core's password hasher. Create a legacy user and API-owned credential in one transaction only if the inspected schema safely permits it; reject duplicate normalized email. Use `rentify_api` credentials for password hashes, secure HttpOnly/SameSite cookies, antiforgery validation, and generic invalid-credential errors. Do not store auth tokens or passwords in browser storage.

- [ ] **Step 5: Run endpoint tests and verify they pass**

Run: `dotnet test api/Rentify.Api.Tests/Rentify.Api.Tests.csproj --filter FullyQualifiedName~CatalogEndpointTests|FullyQualifiedName~AuthEndpointTests`
Expected: PASS, including cookie and no-credential-claiming assertions.

- [ ] **Step 6: Commit catalog and auth endpoints**

```text
feat(api): add catalog and customer authentication
Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>
```

## Task 4: Implement Authoritative, Atomic Rental Booking

**Files:**
- Create: `api/Rentify.Api/Contracts/CreateRentalRequest.cs`
- Create: `api/Rentify.Api/Contracts/RentalResponse.cs`
- Create: `api/Rentify.Api/Services/RentalService.cs`
- Create: `api/Rentify.Api/Endpoints/RentalEndpoints.cs`
- Create: `api/Rentify.Api.Tests/Services/RentalServiceTests.cs`
- Create: `api/Rentify.Api.Tests/Endpoints/RentalEndpointTests.cs`
- Create: `api/Rentify.Api.Tests/Integration/RentalConcurrencyTests.cs`
- Modify: `api/Rentify.Api/Program.cs`

**Interfaces:**
- `CreateRentalRequest` has `PaymentMethod` and `Items: IReadOnlyList<CreateRentalItemRequest>`; each item has `ItemId`, `StartDate: DateOnly`, and `EndDate: DateOnly`.
- `POST /api/rentals` requires a customer session and creates every requested booking atomically. It returns `{ "rentals": [...] }` with server IDs, dates, status, and calculated amounts.
- `GET /api/rentals` requires a customer session and returns only that customer's persisted bookings.
- `RentalService.CreateAsync(ClaimsPrincipal renter, CreateRentalRequest request, CancellationToken cancellationToken)` computes amounts and writes bookings in one serializable SQL Server transaction.
- Active booking statuses that block availability: `submitted`, `under_review`, `ready`, and `active`; checkout/end date is exclusive.

- [ ] **Step 1: Write failing pricing, validation, ownership, and transaction tests**

Add tests asserting e-wallet fees are 10% service + 8% insurance; COD fees are 0% service + 5% insurance; amounts are rounded to two decimals; forged client totals/user IDs are ignored; checkout dates are exclusive; invalid dates/methods/listings are rejected; one overlapping active booking blocks a request; and a multi-item request persists none if any item is unavailable.

- [ ] **Step 2: Run the focused tests and verify they fail**

Run: `dotnet test api/Rentify.Api.Tests/Rentify.Api.Tests.csproj --filter FullyQualifiedName~RentalServiceTests|FullyQualifiedName~RentalEndpointTests`
Expected: FAIL because rental contracts/service/routes are absent.

- [ ] **Step 3: Implement the booking service**

Derive renter ID from the authenticated claim only. Read listing prices from the legacy listings table, calculate PHP subtotal and fees using `decimal` and `MidpointRounding.AwayFromZero`, and validate the payment method against `gcash`, `paymaya`, `gotyme`, and `cod`. Ignore any client-sent user IDs/totals. Persist the selected payment method as unprocessed; do not imply payment was collected.

- [ ] **Step 4: Implement overlap-safe atomic persistence and routes**

Use one serializable transaction for the complete request and indexed overlap checks for the same listing where `existing.StartDate < requested.EndDate && requested.StartDate < existing.EndDate` and existing status is active. Return an explicit conflict for unavailable dates; return field validation errors for malformed requests. Add authenticated renter-only `POST /api/rentals` and `GET /api/rentals`.

- [ ] **Step 5: Add SQL Server concurrency integration test**

Use only a separately configured disposable test database (for example `Rentify_Test`), never the developer's RentifyDB or production. Run two concurrent requests for the same listing/date range and assert exactly one succeeds and one persisted booking exists. Also assert failed multi-item checkout leaves no partial rows.

- [ ] **Step 6: Run rental tests and verify they pass**

Run: `dotnet test api/Rentify.Api.Tests/Rentify.Api.Tests.csproj --filter FullyQualifiedName~Rental`
Expected: PASS; SQL Server integration tests may be explicitly skipped only when no test-database connection is configured.

- [ ] **Step 7: Commit rental booking behavior**

```text
feat(api): persist validated rental bookings
Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>
```

## Task 5: Connect the React Customer Flow to the API

**Files:**
- Create: `frontend/src/lib/calendarDate.js`
- Create: `frontend/src/lib/calendarDate.test.js`
- Modify: `frontend/src/lib/api.js`
- Modify: `frontend/src/contexts/AppContext.jsx`
- Modify: `frontend/src/pages/customerpages/Reserve.jsx`
- Modify: `frontend/src/pages/customerpages/Checkout.jsx`
- Modify: `frontend/vite.config.js`

**Interfaces:**
- Live requests remain same-origin `/api/...` and are forwarded by Vite to `http://127.0.0.1:5080`; cookies are included and antiforgery tokens are sent on state-changing requests.
- `toCalendarDate(date: Date): string` returns the selected local calendar date as `YYYY-MM-DD` without UTC day shifts.
- `POST /api/rentals` payload is `{ paymentMethod, items: [{ itemId, startDate, endDate }] }`; no user ID, price, fee, insurance, or total is sent by the client.
- Demo mode continues to use the current browser mock handlers; live mode must not replace failed catalog/auth/booking requests with mock success.

- [ ] **Step 1: Write the failing local-date serialization test**

Add `calendarDate.test.js` using Node's built-in `node:test`. Test `toCalendarDate(new Date(2026, 11, 1)) === "2026-12-01"` and that dates across daylight-saving/timezone boundaries serialize to their selected local day.

- [ ] **Step 2: Run the date test and verify it fails**

Run: `node --test frontend/src/lib/calendarDate.test.js`
Expected: FAIL because the helper does not exist.

- [ ] **Step 3: Implement local calendar serialization and update the picker**

Implement `toCalendarDate` using local year/month/day fields. Use it from `DateRangePicker` instead of `toISOString()` so the API receives date-only values. Keep checkout-exclusive duration math consistent.

- [ ] **Step 4: Integrate session, catalog, and rental loading**

In non-demo mode, restore session from `/api/auth/me`, use `/api/auth/csrf` and cookie credentials for state-changing calls, call `/api/auth/logout`, load `/api/items` and `/api/rentals`, and avoid mock listings/rentals when an API request fails. Show an actionable catalog/load error rather than silently presenting mock data as live data.

- [ ] **Step 5: Integrate both reservation screens and error handling**

Update Reserve to send `paymentMethod` and `items: [{ itemId, startDate, endDate }]` using date-only values; remove `userId` from its request. Update Checkout to submit the full cart in one request with the shared date range, use returned booking IDs/details, and clear the cart only after success. Remove the per-item catch that manufactures local booking IDs. Keep local demo behavior only when `isDemoMode` is true.

- [ ] **Step 6: Configure Vite API proxy and run frontend checks**

Proxy `/api` to `http://127.0.0.1:5080`. Run:

```text
node --test frontend/src/lib/calendarDate.test.js
npm run lint
npm run build
```

Expected: all tests and frontend checks pass.

- [ ] **Step 7: Commit frontend integration**

```text
feat(frontend): connect customer rentals to the API
Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>
```

## Task 6: Document Safe Local Setup and Verify End-to-End

**Files:**
- Modify: `README.md`
- Add/modify: `api/Rentify.Api/Properties/launchSettings.json` (local non-secret URL only)
- Add: `api/Rentify.Api/appsettings.Development.json` only if it contains non-secret defaults; do not store credentials

**Interfaces:**
- API listens at `http://127.0.0.1:5080` in local development.
- SQL Server connection is supplied via `ConnectionStrings__Rentify`; secrets remain in .NET user-secrets or environment variables.
- EF migration command targets only the configured RentifyDB after schema review and explicit local operator confirmation.

- [ ] **Step 1: Document API setup and schema safety**

Add README instructions for running the .NET API, setting local connection configuration without committing credentials, running in demo/live modes, reviewing the generated migration, applying it only to the intended database, and troubleshooting unavailable database/schema mappings.

- [ ] **Step 2: Run all targeted verification**

Run:

```text
dotnet test api/Rentify.Api.Tests/Rentify.Api.Tests.csproj
node --test frontend/src/lib/calendarDate.test.js
npm run lint
npm run build
```

Expected: PASS. Run SQL Server integration tests only against the dedicated disposable test database.

- [ ] **Step 3: Perform a local end-to-end smoke check**

With the schema preflight complete and a safe test database configured: start API and Vite, register a new test customer, reload and verify the session, browse a persisted listing, create a reservation, verify it in My Rentals after refresh, and attempt an overlapping reservation to verify a conflict. Confirm an API outage produces an error and no local success-shaped booking.

- [ ] **Step 4: Commit setup documentation**

```text
docs: explain Rentify API local setup
Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>
```

## Plan Self-Review

- **Spec coverage:** API scaffold/health: Task 1; schema inspection and non-destructive EF model/migration: Task 2; catalog and authentication: Task 3; authoritative, atomic rentals, concurrency, and renter-only history: Task 4; live/demo frontend integration and error handling: Task 5; runbook and end-to-end smoke: Task 6.
- **Step scan:** Each task has a failing test or an explicit read-only/manual safety gate before implementation, a focused verification command, and a bounded deliverable.
- **Type consistency:** `DateOnly` dates, `PaymentMethod`, and `Items` request contract are shared between the API and the frontend; user/listing key types are intentionally set only after schema inspection.
- **Review focus:** All five identified failure modes are pinned to tests in Tasks 2, 4, and 5.
- **Proportion:** The plan adds only the new API, necessary frontend integration, focused tests, and setup documentation; it does not implement admin/payment-provider features.
