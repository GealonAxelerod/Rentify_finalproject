using Microsoft.OpenApi;
using Swashbuckle.AspNetCore.SwaggerGen;

namespace Rentify.Api.OpenApi;

public sealed class AntiforgeryHeaderOperationFilter : IOperationFilter
{
    public void Apply(OpenApiOperation operation, OperationFilterContext context)
    {
        var method = context.ApiDescription.HttpMethod;
        if (method is not ("POST" or "PUT" or "PATCH" or "DELETE"))
        {
            return;
        }

        operation.Parameters ??= [];
        if (operation.Parameters.Any(parameter => parameter.Name == "X-CSRF-TOKEN"))
        {
            return;
        }

        operation.Parameters.Add(new OpenApiParameter
        {
            Name = "X-CSRF-TOKEN",
            In = ParameterLocation.Header,
            Required = true,
            Description = "Get a request token from GET /api/auth/csrf.",
            Schema = new OpenApiSchema { Type = JsonSchemaType.String }
        });
    }
}
