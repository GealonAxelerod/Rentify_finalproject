using demo_webapi_api.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace demo_webapi_api.Migrations;

[DbContext(typeof(AppDbContext))]
[Migration("20261202000100_RepairAuthenticationSchema")]
public partial class RepairAuthenticationSchema : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
IF OBJECT_ID('dbo.rental_orders', 'U') IS NOT NULL
   AND COL_LENGTH('dbo.rental_orders', 'renter_id') IS NULL
BEGIN
    ALTER TABLE dbo.rental_orders ADD renter_id int NULL;
    ALTER TABLE dbo.rental_orders
        ADD CONSTRAINT FK_rental_orders_users_renter_id
        FOREIGN KEY (renter_id) REFERENCES dbo.users(id);
END;

IF OBJECT_ID('dbo.admin_users', 'U') IS NOT NULL
   AND COL_LENGTH('dbo.admin_users', 'status') IS NULL
BEGIN
    ALTER TABLE dbo.admin_users
        ADD status nvarchar(20) NOT NULL
            CONSTRAINT DF_admin_users_status DEFAULT N'active';
END;
""");
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        // Keep compatibility columns after rollback to protect persisted rental data.
    }
}
