using System.IdentityModel.Tokens.Jwt;
using demo_webapi_api.DTOs;
using demo_webapi_api.Services;
using demo_webapi_api.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace demo_webapi_api.Controllers.V1;

[ApiController]
[Route("api/auth")]
[Tags("Authentication")]
public class AuthController : ControllerBase
{
    private readonly IAuthService authService;
    private readonly AppDbContext db;
    public AuthController(IAuthService authService, AppDbContext db)
    {
        this.authService = authService;
        this.db = db;
    }

    [HttpPost("register", Name = "Register")]
    public Task<IResult> Register(RegisterRequest request, CancellationToken cancellationToken)
    {
        return authService.RegisterAsync(request, cancellationToken);
    }

    [HttpPost("login", Name = "Login")]
    public Task<IResult> Login(LoginRequest request, CancellationToken cancellationToken)
    {
        return authService.LoginAsync(request, cancellationToken);
    }

    [HttpGet("me")]
    [Authorize(Policy = "UserOrAdmin")]
    public async Task<IResult> Me(CancellationToken cancellationToken)
    {
        var sub = User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value;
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

        var role = User.FindFirst("role")?.Value ?? "User";
        var rentalCount = await db.RentalBookings.CountAsync(booking => booking.RenterId == userId, cancellationToken);
        var favoriteCount = await db.Favorites.CountAsync(favorite => favorite.UserId == userId, cancellationToken);
        return Results.Ok(new UserProfileResponse
        {
            Id = user.Id,
            FullName = user.FullName,
            Email = user.Email,
            Phone = user.Phone,
            Location = user.Location,
            AvatarUrl = user.AvatarUrl,
            Role = role,
            RentalCount = rentalCount,
            FavoriteCount = favoriteCount
        });
    }
}
