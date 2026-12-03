using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.EntityFrameworkCore.Infrastructure;
using demo_webapi_api.Data;

#nullable disable

namespace demo_webapi_api.Migrations;

[DbContext(typeof(AppDbContext))]
[Migration("20261201000200_AddRentifyMarketplaceColumns")]
public partial class AddRentifyMarketplaceColumns : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
IF COL_LENGTH('dbo.users', 'location') IS NULL
    ALTER TABLE dbo.users ADD location nvarchar(255) NULL;
IF COL_LENGTH('dbo.items', 'owner_user_id') IS NULL
    ALTER TABLE dbo.items ADD owner_user_id int NULL;
IF NOT EXISTS (
    SELECT 1 FROM sys.foreign_keys
    WHERE name = 'FK_items_owner_user_users'
)
    ALTER TABLE dbo.items
    ADD CONSTRAINT FK_items_owner_user_users
    FOREIGN KEY (owner_user_id) REFERENCES dbo.users(id);
IF COL_LENGTH('dbo.items', 'owner_id') IS NOT NULL
    ALTER TABLE dbo.items ALTER COLUMN owner_id int NULL;
IF COL_LENGTH('dbo.rental_orders', 'subtotal') IS NULL
    ALTER TABLE dbo.rental_orders ADD subtotal decimal(18,2) NULL;
IF COL_LENGTH('dbo.rental_orders', 'service_fee') IS NULL
    ALTER TABLE dbo.rental_orders ADD service_fee decimal(18,2) NULL;
IF COL_LENGTH('dbo.rental_orders', 'damage_insurance') IS NULL
    ALTER TABLE dbo.rental_orders ADD damage_insurance decimal(18,2) NULL;
""");
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        // Rollback is intentionally unavailable so an operator cannot
        // accidentally discard marketplace profile or booking-breakdown data.
    }
}
