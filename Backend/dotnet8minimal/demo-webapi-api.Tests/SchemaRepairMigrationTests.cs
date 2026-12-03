using demo_webapi_api.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace demo_webapi_api.Tests;

public sealed class SchemaRepairMigrationTests
{
    [Fact]
    public void AddsColumnsRequiredByAuthenticationQueries()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseSqlServer("Server=(local);Database=RentifyDB;Trusted_Connection=True;TrustServerCertificate=True")
            .Options;
        using var db = new AppDbContext(options);

        var script = db.Database.GetService<IMigrator>()
            .GenerateScript("20261201000200_AddRentifyMarketplaceColumns");

        Assert.Contains("COL_LENGTH('dbo.rental_orders', 'renter_id')", script, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("ALTER TABLE dbo.rental_orders ADD renter_id int NULL", script, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("FK_rental_orders_users_renter_id", script, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("COL_LENGTH('dbo.admin_users', 'status')", script, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("ADD status nvarchar(20) NOT NULL", script, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("DEFAULT N'active'", script, StringComparison.OrdinalIgnoreCase);
    }
}
