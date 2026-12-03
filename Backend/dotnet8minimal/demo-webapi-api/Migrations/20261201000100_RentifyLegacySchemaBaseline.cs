using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.EntityFrameworkCore.Infrastructure;
using demo_webapi_api.Data;

#nullable disable

namespace demo_webapi_api.Migrations;

[DbContext(typeof(AppDbContext))]
[Migration("20261201000100_RentifyLegacySchemaBaseline")]
public partial class RentifyLegacySchemaBaseline : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        // Intentionally a baseline: all existing Rentify tables are legacy dbo
        // tables and are excluded from EF migration creation.
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
    }
}
