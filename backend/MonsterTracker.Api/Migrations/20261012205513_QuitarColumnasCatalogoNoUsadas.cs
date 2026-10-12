using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MonsterTracker.Api.Migrations
{
    /// <inheritdoc />
    public partial class QuitarColumnasCatalogoNoUsadas : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "DescripcionFuenteUrl",
                table: "Catalogo");

            migrationBuilder.DropColumn(
                name: "Moneda",
                table: "Catalogo");

            migrationBuilder.DropColumn(
                name: "Precio",
                table: "Catalogo");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "DescripcionFuenteUrl",
                table: "Catalogo",
                type: "TEXT",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Moneda",
                table: "Catalogo",
                type: "TEXT",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "Precio",
                table: "Catalogo",
                type: "TEXT",
                nullable: true);
        }
    }
}
