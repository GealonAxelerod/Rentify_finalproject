using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using demo_webapi_api.Data;
using demo_webapi_api.DTOs;
using demo_webapi_api.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

namespace demo_webapi_api.Services;

public sealed class AuthService : IAuthService
{
    private readonly AppDbContext db;
    private readonly IPasswordHasher<User> passwordHasher;
    private readonly JwtSettings jwt;

    public AuthService(AppDbContext db, IPasswordHasher<User> passwordHasher, JwtSettings jwt)
    {
        this.db = db;
        this.passwordHasher = passwordHasher;
        this.jwt = jwt;
    }

    public async Task<IResult> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        if (request.Password.Length < 8)
        {
            return Results.BadRequest(new { message = "Password must be at least 8 characters." });
        }

        if (await db.Users.AnyAsync(user =>
            user.Email.ToLower() == email, cancellationToken))
        {
            return DuplicateUser();
        }

        var user = new User
        {
            FullName = request.FullName.Trim(),
            Email = email,
            Status = "active",
            JoinedDate = DateOnly.FromDateTime(DateTime.UtcNow)
        };
        user.PasswordHash = passwordHasher.HashPassword(user, request.Password);
        db.Users.Add(user);

        try
        {
            await db.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException exception) when (exception.InnerException is SqlException { Number: 2601 or 2627 })
        {
            return DuplicateUser();
        }

        var role = "User";
        var profile = await BuildProfileAsync(user, role, cancellationToken);
        var (token, expiresAt) = await CreateTokenAsync(user, role, cancellationToken);
        return Results.Created($"/api/users/{user.Id}", new AuthResponse
        {
            Message = "Registration successful.",
            Token = token,
            ExpiresAt = expiresAt,
            User = profile
        });
    }

    public async Task<IResult> LoginAsync(LoginRequest request, CancellationToken cancellationToken)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var user = await db.Users.FirstOrDefaultAsync(user =>
            user.Email.ToLower() == email && user.Status == "active", cancellationToken);

        if (user is null)
        {
            return InvalidCredentials();
        }

        var passwordResult = passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);
        if (passwordResult == PasswordVerificationResult.Failed)
        {
            return InvalidCredentials();
        }

        if (passwordResult == PasswordVerificationResult.SuccessRehashNeeded)
        {
            user.PasswordHash = passwordHasher.HashPassword(user, request.Password);
            await db.SaveChangesAsync(cancellationToken);
        }

        var role = await GetRoleAsync(user, cancellationToken);
        var profile = await BuildProfileAsync(user, role, cancellationToken);
        var (token, expiresAt) = await CreateTokenAsync(user, role, cancellationToken);
        return Results.Ok(new AuthResponse
        {
            Message = "Login successful.",
            Token = token,
            ExpiresAt = expiresAt,
            User = profile
        });
    }

    private static IResult DuplicateUser()
    {
        return Results.Conflict(new { message = "Username or email is already registered." });
    }

    private static IResult InvalidCredentials()
    {
        return Results.Json(
            new { message = "Invalid username/email or password." },
            statusCode: StatusCodes.Status401Unauthorized);
    }

    private async Task<string> GetRoleAsync(User user, CancellationToken cancellationToken)
    {
        // The users table has a role column; use it directly.
        // Also promote to Admin if the user appears in the admin_users table.
        if (string.Equals(user.Role, "Admin", StringComparison.OrdinalIgnoreCase))
            return "Admin";

        var isAdmin = await db.AdminUsers.AsNoTracking().AnyAsync(admin =>
            admin.Email != null
            && admin.Email.ToLower() == user.Email.ToLower()
            && admin.Status != null
            && admin.Status.ToLower() == "active", cancellationToken);
        return isAdmin ? "Admin" : "User";
    }

    private async Task<UserProfileResponse> BuildProfileAsync(User user, string role, CancellationToken cancellationToken)
    {
        var rentalCount = await db.RentalBookings.CountAsync(booking => booking.RenterId == user.Id, cancellationToken);
        var favoriteCount = await db.Favorites.CountAsync(favorite => favorite.UserId == user.Id, cancellationToken);
        return new UserProfileResponse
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
        };
    }

    private Task<(string Token, DateTime ExpiresAt)> CreateTokenAsync(User user, string role, CancellationToken cancellationToken)
    {
        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(JwtRegisteredClaimNames.Email, user.Email),
            new(JwtRegisteredClaimNames.Name, user.FullName),
            new("role", role),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };
        var expiresAt = DateTime.UtcNow.AddMinutes(60);
        var credentials = new SigningCredentials(jwt.SigningKey, SecurityAlgorithms.HmacSha256);
        var token = new JwtSecurityToken(
            issuer: jwt.Issuer,
            audience: jwt.Audience,
            claims: claims,
            expires: expiresAt,
            signingCredentials: credentials);
        return Task.FromResult((new JwtSecurityTokenHandler().WriteToken(token), expiresAt));
    }
}
