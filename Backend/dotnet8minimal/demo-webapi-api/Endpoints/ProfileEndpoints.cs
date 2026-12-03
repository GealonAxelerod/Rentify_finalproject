using System.IdentityModel.Tokens.Jwt;
using demo_webapi_api.Data;
using demo_webapi_api.DTOs;
using Microsoft.EntityFrameworkCore;

namespace demo_webapi_api.Endpoints;

public static class ProfileEndpoints
{
    public static RouteGroupBuilder MapProfileEndpoints(this IEndpointRouteBuilder routes)
    {
        var group = routes.MapGroup("/api/users")
            .RequireAuthorization("UserOrAdmin")
            .WithTags("Profile");

        group.MapGet("/profile", GetProfile)
            .WithSummary("Get the current user profile")
            .WithDescription("Returns persisted profile fields and live rental/favorite counts.")
            .Produces<UserProfileResponse>(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status401Unauthorized);

        group.MapPut("/profile", UpdateProfile)
            .WithSummary("Update the current user profile")
            .WithDescription("Updates name, email, phone, location, and avatar URL for the authenticated user.")
            .Produces<UserProfileResponse>(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status409Conflict)
            .Produces(StatusCodes.Status401Unauthorized);

        return group;
    }

    private static async Task<IResult> GetProfile(
        System.Security.Claims.ClaimsPrincipal principal,
        AppDbContext db,
        CancellationToken cancellationToken)
        => await ProfileResult(principal, db, cancellationToken);

    private static async Task<IResult> UpdateProfile(
        UpdateProfileRequest request,
        System.Security.Claims.ClaimsPrincipal principal,
        AppDbContext db,
        CancellationToken cancellationToken)
    {
        var sub = principal.FindFirst(JwtRegisteredClaimNames.Sub)?.Value;
        if (!int.TryParse(sub, out var userId))
        {
            return Results.Unauthorized();
        }

        var user = await db.Users.FirstOrDefaultAsync(candidate =>
            candidate.Id == userId && candidate.Status == "active", cancellationToken);
        if (user is null)
        {
            return Results.Unauthorized();
        }

        var email = request.Email.Trim().ToLowerInvariant();
        if (await db.Users.AnyAsync(candidate =>
            candidate.Id != userId && candidate.Email.ToLower() == email, cancellationToken))
        {
            return Results.Conflict(new { message = "Email is already registered." });
        }

        user.FullName = request.FullName.Trim();
        user.Email = email;
        user.Phone = request.Phone?.Trim();
        user.Location = request.Location?.Trim();
        user.AvatarUrl = request.AvatarUrl?.Trim();
        user.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(cancellationToken);
        return await ProfileResult(principal, db, cancellationToken);
    }

    private static async Task<IResult> ProfileResult(
        System.Security.Claims.ClaimsPrincipal principal,
        AppDbContext db,
        CancellationToken cancellationToken)
    {
        var sub = principal.FindFirst(JwtRegisteredClaimNames.Sub)?.Value;
        if (!int.TryParse(sub, out var userId))
        {
            return Results.Unauthorized();
        }

        var user = await db.Users.AsNoTracking()
            .FirstOrDefaultAsync(candidate => candidate.Id == userId && candidate.Status == "active", cancellationToken);
        if (user is null)
        {
            return Results.Unauthorized();
        }

        var role = principal.FindFirst("role")?.Value ?? "User";
        return Results.Ok(new UserProfileResponse
        {
            Id = user.Id,
            FullName = user.FullName,
            Email = user.Email,
            Phone = user.Phone,
            Location = user.Location,
            AvatarUrl = user.AvatarUrl,
            Role = role,
            RentalCount = await db.RentalBookings.CountAsync(booking => booking.RenterId == userId, cancellationToken),
            FavoriteCount = await db.Favorites.CountAsync(favorite => favorite.UserId == userId, cancellationToken)
        });
    }
}
