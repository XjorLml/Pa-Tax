using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TaxBuddy.Web.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddServiceClientSeen : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "client_seen_at",
                table: "service_engagements",
                type: "timestamp with time zone",
                nullable: true);

            // F21 (CU09): services that exist when this ships start as seen, so old activity isn't shown as new.
            migrationBuilder.Sql("UPDATE service_engagements SET client_seen_at = now();");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "client_seen_at",
                table: "service_engagements");
        }
    }
}
