using demo_webapi_api.Data;
using Microsoft.EntityFrameworkCore;

namespace demo_webapi_api.Tests;

public sealed class LegacySchemaTests
{
    [Fact]
    public void MapsUsersItemsFavoritesAndOrdersToLegacyTables()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseSqlite("Data Source=:memory:")
            .Options;
        using var db = new AppDbContext(options);
        var model = db.Model;

        Assert.Equal("dbo", model.FindEntityType(typeof(demo_webapi_api.Models.User))!.GetSchema());
        Assert.Equal("users", model.FindEntityType(typeof(demo_webapi_api.Models.User))!.GetTableName());
        Assert.Equal("dbo", model.FindEntityType(typeof(demo_webapi_api.Models.Listing))!.GetSchema());
        Assert.Equal("items", model.FindEntityType(typeof(demo_webapi_api.Models.Listing))!.GetTableName());
        Assert.Equal("dbo", model.FindEntityType(typeof(demo_webapi_api.Models.Favorite))!.GetSchema());
        Assert.Equal("user_favorites", model.FindEntityType(typeof(demo_webapi_api.Models.Favorite))!.GetTableName());
    }

    [Fact]
    public void LegacyMigrationsDoNotCreateParallelUsersTable()
    {
        var migrationNames = Directory.GetFiles(
            Path.Combine(AppContext.BaseDirectory, "..", "..", "..", "..", "demo-webapi-api", "Migrations"),
            "*.cs");

        var migrationSources = string.Join("\n", migrationNames.Select(File.ReadAllText));
        Assert.DoesNotContain("CreateTable(\"Users\"", migrationSources);
        Assert.DoesNotContain("name: \"Users\"", migrationSources);
    }
}
