# Swagger/OpenAPI Interactive Documentation

## Intent

Make the .NET 8 API discoverable and testable from Swagger UI, including protected JWT endpoints, without changing authentication, database configuration, services, or JSON behavior.

## Current state

Swashbuckle is already referenced by the project. `Program.cs` registers API Explorer and Swagger and enables Swagger UI in Development, but Swagger has no API metadata or JWT security scheme. `AuthController` exposes register, login, and me routes with `IResult` responses and no explicit response metadata. Registration returns an anonymous payload while the existing `RegisterResponse` DTO is empty. The protected admin dashboard and root health endpoint are minimal APIs. There is no `WeatherForecastController`.

## Approaches

- **XML summaries and explicit OpenAPI response metadata (selected):** Reuse Swashbuckle; add API metadata, JWT Bearer security, response types/statuses, and summaries. Populate the existing `RegisterResponse` for documentation while leaving the service's anonymous runtime response unchanged.
- **Add a Swagger annotations package:** Unnecessary dependency because XML comments and built-in API metadata are sufficient.
- **Refactor actions to typed results:** Could improve inference but changes endpoint signatures and is broader than documentation.

## Design

- Configure title, version, description, HTTP Bearer/JWT security definition and global security requirement in `AddSwaggerGen`.
- Keep Swagger UI enabled in Development. Preserve the existing authentication/authorization order and JWT behavior.
- Document `/api/auth/register`, `/api/auth/login`, and `/api/auth/me`, including request models, success/error statuses, and response schemas. Add summaries and response metadata for the existing minimal endpoints.
- Use the existing `RegisterResponse` as the register response schema; its properties mirror the current anonymous JSON payload. Add a `CurrentUserResponse` schema for `/api/auth/me`. These response models are documentation metadata only; do not change service implementations or runtime payloads.
- Do not add a WeatherForecast endpoint or change connection strings, database behavior, or packages unless verification proves the existing package is insufficient.

## Verification

Restore/build the project, run `dotnet watch --project .\demo-webapi-api.csproj` from the project directory, confirm `/swagger/index.html` and the generated document, then exercise login/register and authorize a protected request with the returned JWT. App startup continues to depend on the configured SQL Server instance being available.
