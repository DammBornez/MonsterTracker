using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MonsterTracker.Api.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Catalogo",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    Nombre = table.Column<string>(type: "TEXT", nullable: false),
                    Sabor = table.Column<string>(type: "TEXT", nullable: true),
                    Categoria = table.Column<string>(type: "TEXT", nullable: true),
                    Pais = table.Column<string>(type: "TEXT", nullable: true),
                    Barcode = table.Column<string>(type: "TEXT", nullable: true),
                    Descripcion = table.Column<string>(type: "TEXT", nullable: true),
                    DescripcionFuenteUrl = table.Column<string>(type: "TEXT", nullable: true),
                    Notas = table.Column<string>(type: "TEXT", nullable: true),
                    Precio = table.Column<decimal>(type: "TEXT", nullable: true),
                    Moneda = table.Column<string>(type: "TEXT", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Catalogo", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Consumos",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    IdMonster = table.Column<int>(type: "INTEGER", nullable: false),
                    FechaConsumo = table.Column<DateTime>(type: "TEXT", nullable: false),
                    Cantidad = table.Column<int>(type: "INTEGER", nullable: false, defaultValue: 1)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Consumos", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Consumos_Catalogo_IdMonster",
                        column: x => x.IdMonster,
                        principalTable: "Catalogo",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "Nutricion",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    IdMonster = table.Column<int>(type: "INTEGER", nullable: false),
                    Cafeina = table.Column<decimal>(type: "TEXT", nullable: true),
                    Azucar = table.Column<decimal>(type: "TEXT", nullable: true),
                    Calorias = table.Column<decimal>(type: "TEXT", nullable: true),
                    Sodio = table.Column<decimal>(type: "TEXT", nullable: true),
                    Taurina = table.Column<decimal>(type: "TEXT", nullable: true),
                    NutrientesExtraJson = table.Column<string>(type: "TEXT", nullable: true),
                    ServingSizeMl = table.Column<int>(type: "INTEGER", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Nutricion", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Nutricion_Catalogo_IdMonster",
                        column: x => x.IdMonster,
                        principalTable: "Catalogo",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Catalogo_Barcode",
                table: "Catalogo",
                column: "Barcode",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Consumos_FechaConsumo",
                table: "Consumos",
                column: "FechaConsumo");

            migrationBuilder.CreateIndex(
                name: "IX_Consumos_IdMonster",
                table: "Consumos",
                column: "IdMonster");

            migrationBuilder.CreateIndex(
                name: "IX_Nutricion_IdMonster",
                table: "Nutricion",
                column: "IdMonster",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Consumos");

            migrationBuilder.DropTable(
                name: "Nutricion");

            migrationBuilder.DropTable(
                name: "Catalogo");
        }
    }
}
