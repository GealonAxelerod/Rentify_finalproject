# Swagger/OpenAPI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Provide interactive, JWT-aware Swagger documentation for the existing .NET 8 API.

**Architecture:** Reuse the installed Swashbuckle package and the existing Swagger middleware. Add OpenAPI metadata/security in `Program.cs`, XML documentation and explicit response metadata for the controller and minimal endpoints, and response models that describe existing JSON without changing runtime behavior.

**Tech Stack:** .NET 8, ASP.NET Core MVC/minimal APIs, Swashbuckle.AspNetCore 10.3.1.

**Spec:** [2026-12-01-swagger-openapi-design.md](../specs/2026-12-01-swagger-openapi-design.md)

## Global Constraints

- Target framework remains `net8.0`.
- Reuse the installed `Swashbuckle.AspNetCore` package; do not add another Swagger package.
- Swagger UI remains enabled only in `Development`.
- Keep authentication/JWT behavior, service implementations, connection strings, routes, and runtime JSON payloads unchanged.
- Document existing routes only; do not add a WeatherForecast endpoint.

## Review Focus

- Missing or invalid JWT on `/api/auth/me` and `/api/admin/dashboard` should be documented as `401`.
- Missing/invalid JWT on the role-protected admin route may produce `403` for an authenticated user without the required role.
- Invalid login credentials return `401`, not a validation response.
- Invalid request models on `[ApiController]` actions return `400`.
- Registration duplicate conflicts return `409`; valid registration returns `201`.
- Swagger UI and its JSON document remain unavailable outside Development.

---

### Task 1: Configure Swagger metadata and JWT security

**Files:**
- Modify: `demo-webapi-api/Program.cs`
- Modify: `demo-webapi-api/demo-webapi-api.csproj`

**Interfaces:**
- Produces the `v1` Swagger document with title and description.
- Defines the `Bearer` HTTP authentication scheme in the `Authorization` header, with JWT format, and registers a security requirement.
- Enables XML documentation generation and loads the generated XML file in Swashbuckle.

- [ ] **Step 1: Configure `AddSwaggerGen`**

Add `OpenApiInfo` metadata (`Title`, `Version = "v1"`, `Description`), the `Bearer` HTTP scheme (`Scheme = "bearer"`, `BearerFormat = "JWT"`, `In = Header`, `Name = "Authorization"`), and a matching security requirement.

- [ ] **Step 2: Enable XML comments**

Set `GenerateDocumentationFile` in the project file and configure Swashbuckle to include the generated XML comments file.

- [ ] **Step 3: Preserve middleware behavior**

Keep Swagger/Swagger UI inside the existing Development check. Keep HTTPS redirection, CORS, authentication, and authorization ordering unchanged.

- [ ] **Step 4: Build**

Run: `dotnet build .\demo-webapi-api\demo-webapi-api.csproj`

Expected: build succeeds without errors.

### Task 2: Document the existing endpoint contracts

**Files:**
- Modify: `demo-webapi-api/Controllers/V1/AuthController.cs`
- Modify: `demo-webapi-api/Endpoints/ApiEndpoints.cs`
- Modify: `demo-webapi-api/DTOs/Outcomings/RegisterResponse.cs`
- Create: `demo-webapi-api/DTOs/Outcomings/CurrentUserResponse.cs`

**Interfaces:**
- `RegisterResponse` documents the current registration payload: `Message`, `Id`, `FullName`, `Username`, `Email`, and `Role`.
- `CurrentUserResponse` documents the current `/api/auth/me` payload: nullable `UserId`, `Username`, `Email`, `FullName`, and `Role`.
- Controller action signatures and service behavior remain unchanged.

- [ ] **Step 1: Add auth action XML summaries and response metadata**

Document register (`201`, `400`, `409`), login (`200` with `AuthResponse`, `400`, `401`), and me (`200` with `CurrentUserResponse`, `401`) using XML summaries and `[ProducesResponseType]`. Keep request parameters and response bodies unchanged.

- [ ] **Step 2: Populate the registration response schema**

Add the six properties listed above to the existing `RegisterResponse`. Use `int` for `Id` to match `User.Id`; do not change `AuthService` to return this DTO.

- [ ] **Step 3: Add the current-user response schema**

Create `CurrentUserResponse` with nullable string properties matching the existing claims-based response. Reference it only in OpenAPI response metadata; keep `Me()` returning its current anonymous object.

- [ ] **Step 4: Document minimal endpoints**

Add summaries, descriptions, tags, and response status metadata to `/` and `/api/admin/dashboard`, including the admin route's `401` and `403` outcomes.

- [ ] **Step 5: Build**

Run: `dotnet build .\demo-webapi-api\demo-webapi-api.csproj`

Expected: build succeeds without errors.

### Task 3: Verify the generated OpenAPI and UI

**Files:**
- No additional files.

**Interfaces:**
- Swagger UI: `/swagger/index.html`
- OpenAPI JSON: `/swagger/v1/swagger.json`

- [ ] **Step 1: Restore and build from the worktree root**

Run: `dotnet restore .\demo-webapi-api\demo-webapi-api.csproj`

Run: `dotnet build .\demo-webapi-api\demo-webapi-api.csproj`

Expected: both commands succeed.

- [ ] **Step 2: Run the application**

Run from `dotnet8minimal`: `dotnet watch --project .\demo-webapi-api\demo-webapi-api.csproj`

Expected: the application starts in Development. The configured `SQLEXPRESS` instance must be available because startup ensures the database exists.

- [ ] **Step 3: Verify Swagger output**

Open `http://localhost:5002/swagger/index.html` (or the configured launch URL) and verify auth routes, request/response schemas, status codes, and the Authorize button. Verify `/swagger/v1/swagger.json` includes the `Bearer` scheme and requirement.

- [ ] **Step 4: Verify protected requests**

In Swagger UI, verify invalid request data returns `400`, invalid login credentials return `401`, and duplicate registration returns `409`. Verify missing and invalid tokens return `401` on `/api/auth/me` and `/api/admin/dashboard`; verify an authenticated non-admin token returns `403` on the dashboard. Register or log in, authorize with the returned token as `Bearer <token>`, and call `/api/auth/me`.

- [ ] **Step 5: Verify package and environment scope**

Run: `dotnet list .\demo-webapi-api\demo-webapi-api.csproj package --include-transitive`

Expected: `Swashbuckle.AspNetCore` is present and the project targets .NET 8. In Production, verify `/swagger/index.html` is not served.
