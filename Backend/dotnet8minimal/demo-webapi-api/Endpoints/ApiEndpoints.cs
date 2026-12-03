using System.Security.Claims;

namespace demo_webapi_api.Endpoints;

public static class ApiEndpoints
{
    public static void MapApiEndpoints(this WebApplication app)
    {
        app.MapGet("/", () => Results.Ok(new
        {
            application = "MinimalAuthApi",
            database = "SQL Server",
            status = "Running"
        }));
    }
}
