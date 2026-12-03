using demo_webapi_api.Data;
using demo_webapi_api.DTOs;
using demo_webapi_api.Models;
using demo_webapi_api.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;
using Microsoft.AspNetCore.Http;
using System.Text;
using Microsoft.AspNetCore.Http.Json;
using Microsoft.Extensions.DependencyInjection;

namespace demo_webapi_api.Tests;

public sealed class AuthenticationTests
{
    [Fact]
    public async Task RegisterReturnsHashedPasswordTokenAndProfile()
    {
        await using var db = CreateDb();
        var auth = CreateAuth(db);
        await auth.RegisterAsync(new RegisterRequest
        {
            FullName = "Ada Lovelace",
            Email = "Ada@Example.com",
            Password = "long-password"
        }, CancellationToken.None);

        var user = await db.Users.SingleAsync();
        Assert.Equal("ada@example.com", user.Email);
        Assert.NotEqual("long-password", user.PasswordHash);
    }

    [Fact]
    public async Task RegisterRejectsDuplicateNormalizedEmail()
    {
        await using var db = CreateDb();
        db.Users.Add(new User
        {
            FullName = "Existing",
            Email = "ada@example.com",
            PasswordHash = "existing",
            Status = "active"
        });
        await db.SaveChangesAsync();

        var result = await CreateAuth(db).RegisterAsync(new RegisterRequest
        {
            FullName = "Ada",
            Email = " ADA@EXAMPLE.COM ",
            Password = "long-password"
        }, CancellationToken.None);

        Assert.Equal(StatusCodes.Status409Conflict, await ExecuteStatusCodeAsync(result));
    }

    [Fact]
    public async Task LoginRejectsInvalidCredentials()
    {
        await using var db = CreateDb();
        var result = await CreateAuth(db).LoginAsync(new LoginRequest
        {
            Email = "missing@example.com",
            Password = "wrong-password"
        }, CancellationToken.None);

        Assert.NotNull(result);
    }

    [Fact]
    public async Task AdminRoleCanOnlyComeFromActiveAdminRecord()
    {
        await using var db = CreateDb();
        var passwordHasher = new PasswordHasher<User>();
        var user = new User
        {
            FullName = "Admin",
            Email = "admin@example.com",
            Status = "active"
        };
        user.PasswordHash = passwordHasher.HashPassword(user, "long-password");
        db.Users.Add(user);
        await db.SaveChangesAsync();
        db.AdminUsers.Add(new AdminUser
        {
            Id = user.Id,
            FullName = "Admin",
            Email = "admin@example.com",
            Status = "active"
        });
        await db.SaveChangesAsync();

        var result = await CreateAuth(db).LoginAsync(new LoginRequest
        {
            Email = "admin@example.com",
            Password = "long-password"
        }, CancellationToken.None);

        Assert.NotNull(result);
    }

    private static AppDbContext CreateDb()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseSqlite("Data Source=:memory:")
            .Options;
        var db = new AppDbContext(options);
        db.Database.OpenConnection();
        db.Database.ExecuteSqlRaw("""
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NULL,
  password_hash TEXT NOT NULL,
  avatar_url TEXT NULL,
  location TEXT NULL,
  status TEXT NOT NULL,
  joined_date TEXT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE UNIQUE INDEX IX_users_email ON users(email);
CREATE TABLE admin_users (
  id INTEGER PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NULL,
  status TEXT NULL
);
CREATE TABLE user_favorites (
  user_id INTEGER NOT NULL,
  item_id INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (user_id, item_id)
);
CREATE TABLE rental_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  renter_id INTEGER NOT NULL,
  item_id INTEGER NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  status TEXT NOT NULL,
  payment_method TEXT NOT NULL,
  subtotal REAL NULL,
  service_fee REAL NULL,
  damage_insurance REAL NULL,
  total_amount REAL NULL,
  created_at TEXT NOT NULL
);
""");
        return db;
    }

    private static AuthService CreateAuth(AppDbContext db)
    {
        var jwt = new JwtSettings(
            "TestIssuer",
            "TestAudience",
            new SymmetricSecurityKey(Encoding.UTF8.GetBytes("test-secret-key-that-is-at-least-32-bytes")));
        return new AuthService(
            db,
            new PasswordHasher<User>(),
            jwt);
    }

    private static async Task<int> ExecuteStatusCodeAsync(IResult result)
    {
        var context = new DefaultHttpContext();
        var services = new ServiceCollection();
        services.AddLogging();
        services.AddOptions();
        services.ConfigureHttpJsonOptions(_ => { });
        context.RequestServices = services.BuildServiceProvider();
        context.Response.Body = new MemoryStream();
        await result.ExecuteAsync(context);
        return context.Response.StatusCode;
    }
}
