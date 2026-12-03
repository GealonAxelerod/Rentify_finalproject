# Rentify Rental API Design

## Intent

Make the customer rental flow real by replacing browser-only demo behavior with a small ASP.NET Core Minimal API backed by the existing RentifyDB. Customers should be able to browse real listings, create an account or sign in, and submit bookings that are validated and persisted by the server.

## Goals

- Read listings from the existing database and return the shape the React app expects.
- Support real customer registration and sign-in, tied to existing user records where the schema permits.
- Persist bookings, associate them with the authenticated renter, and allow that renter to view them.
- Validate item, dates, availability, and price on the server; do not trust browser-submitted totals.
- Preserve existing users/listings tables and data. Add only missing API-owned tables, with EF Core migrations isolated from existing tables.
- Connect the existing customer UI to the API and report failures rather than presenting a failed request as a successful booking.

## Non-goals

- Admin dashboard APIs, owner listing management, messaging, reviews, notifications, and analytics.
- Real payment collection, refunds, or payment-provider integration. The selected method is stored only; no charge is made.
- Password reset email, 2FA, or account recovery beyond what is needed to avoid exposing a fake-success flow.
- Replacing or deleting the existing database, users, listings, or their data.

## Anti-goals

- Do not create duplicate listings or user catalogs when existing tables can be mapped.
- Do not let clients choose booking owner/renter IDs, authoritative prices, fees, insurance amounts, totals, or final status.
- Do not silently fall back to a fake successful booking when the API is unavailable.
- Do not run destructive migrations or alter legacy tables before inspecting their schema and confirming a safe mapping.

## Constraints and verified current state

- The frontend is React/Vite. `frontend/src/lib/api.js` contains browser-demo handlers for items, authentication, rentals, and assistant recommendations. Demo mode is on by default during Vite development.
- `frontend/src/contexts/AppContext.jsx` owns client session and rental state. `Checkout.jsx` and `Reserve.jsx` call `POST /api/rentals`; checkout currently catches API errors per item and creates local demo bookings.
- SQL Server connector code exists in `db/`, and configuration names `RentifyDB`, but no .NET project or checked-in SQL schema was found.
- Database inspection was unavailable because no database connection was configured for the inspection tool. Actual table names, keys, constraints, and data therefore remain unverified.
- Do not inspect or expose `.env.local` secrets. Use the existing local database configuration through approved, local-only means when implementation begins.

## Approaches considered

1. **Map existing users/listings; add API-owned booking/auth tables (selected).** Keep the existing database and its canonical tables/data. Map them read-only where possible; use EF Core migrations only for missing API-owned tables, isolated under a dedicated schema. This avoids duplicate catalogs and avoids taking ownership of legacy structures.
2. **Create a complete API-owned users/listings/bookings model.** Cleaner ownership, but duplicates existing data and needs synchronization or a data migration; not a good fit for the requested startup path.
3. **Map all legacy tables and alter them with API migrations.** Could reuse more existing structures, but risks changing legacy tables whose schema and consumers have not been verified.

## Proposed design

### API and data

- Add a separate ASP.NET Core Minimal API project in the repository, using the installed/current .NET LTS available in the environment and EF Core SQL Server.
- Keep using the existing `RentifyDB`. Before any migration, inspect the live schema and confirm the exact existing listing and user tables, primary keys, column types, and dependencies.
- Map existing listing/user records without creating parallel catalogs. Place new API-owned tables and EF migration history in a dedicated schema (proposed `rentify_api`) so migrations cannot accidentally claim ownership of legacy tables.
- If existing user records cannot safely support authentication, stop before changing the schema and surface the exact incompatibility for a decision. Any new credential table must store a modern password hash, never a plaintext password.
- Store database and token secrets in environment/user secrets, not source control. Use ASP.NET Core's standard cryptographic password-hashing and authentication facilities; authorize all renter-specific booking reads and writes.

### Minimal endpoints

- `GET /api/items` and `GET /api/items/{id}`: return existing listings, initially supporting the frontend's current catalog/detail needs.
- `POST /api/auth/register` and `POST /api/auth/login`: validate inputs and return a safe user profile with an authenticated session.
- `POST /api/rentals`: create a reservation for the authenticated renter. Validate dates, listing existence, availability, payment-method allowlist, and server-calculated amounts. Persist the selected payment method as unprocessed; do not claim payment success.
- `GET /api/rentals`: return only the authenticated renter's persisted rentals.
- `GET /health`: lightweight service health check; database readiness should be separately observable and should not reveal connection details.

### Booking behavior

- Treat the database as authoritative for listing price and booking ownership.
- Treat dates as calendar dates: `startDate` is the pickup/start day and `endDate` is the checkout/return day, exclusive for duration and availability overlap. Duration is the number of calendar days between the two dates, matching the current UI calculation.
- Reject invalid date ranges, unavailable listings, and unsupported payment methods with explicit client errors.
- Prevent overlapping active reservations with a transaction/locking strategy suitable for SQL Server; handle concurrent attempts so two renters cannot both reserve the same item/date range.
- Match the rental UI's current PHP pricing rules, but calculate final amounts on the server: `gcash`, `paymaya`, and `gotyme` add a 10% service fee and 8% damage insurance; `cod` adds no service fee and 5% damage insurance. Use two-decimal monetary amounts and return the persisted booking ID and canonical booking details.
- Preserve one-item reservations and the existing cart flow. For a cart with multiple listings, prefer one atomic server request so the user does not receive partial bookings if one item fails; the exact request/response contract can be settled during implementation after tracing both current callers.

### Frontend integration

- Update the API client to use the configured .NET API in non-demo mode, with a Vite development proxy or equivalent same-origin setup.
- Update customer auth state and request handling to use the chosen authenticated session; keep demo mode available for the existing standalone walkthrough.
- Change checkout/reserve to display server errors, use server-returned booking IDs/details, and clear the cart only after confirmed persistence.
- Remove the API-failure path that currently converts failed checkout requests into local success-shaped bookings.

## Success criteria

- With a configured SQL Server and demo mode disabled, listings come from the database, a new or existing customer can authenticate, and a valid booking is persisted and visible after refresh/sign-in.
- Invalid dates, missing listings, unavailable dates, unauthorized access, and database failures return explicit errors; no phantom booking appears in the UI.
- Booking totals are computed from persisted listing prices on the server, and a concurrent conflicting reservation cannot both succeed.
- Existing legacy tables/data remain unchanged by migrations; new tables and migration history are isolated under the API-owned schema.
- Existing frontend demo walkthrough remains usable when demo mode is enabled.

## Builder decisions

- Exact legacy table/column mapping and feasible user-account linkage, after schema inspection.
- .NET LTS SDK version and final project path, following repository conventions and available SDK.
- Session transport and frontend proxy/configuration, using a secure approach that fits current deployment topology; do not store credentials or password hashes in browser storage.
- Exact DTO field names and status/error codes, while preserving compatibility with the current UI wherever practical.
- Whether a batch booking endpoint is required to preserve atomic multi-item checkout; choose the smallest contract that avoids partial cart success.
- Whether existing data contains users/listings that require a migration, after a read-only schema/data review. No data-clearing step is authorized.
