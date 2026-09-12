using Microsoft.EntityFrameworkCore;
using MonsterTracker.Api.Models;

namespace MonsterTracker.Api.Data;

/// <summary>
/// Nota sobre esquemas: el diseño lógico separa "usuarios" (Consumos) de "monster"
/// (Catalogo/Nutricion) — ver CLAUDE.md → "Modelo de datos". SQLite no soporta esquemas
/// (EF Core los ignora silenciosamente si se configuran), así que en esta fase las tablas
/// son planas. Se introducen esquemas reales al migrar a SQL Server/Azure SQL, que es
/// además cuando la razón original (JOIN entre bases de datos distintas) llega a aplicar.
/// </summary>
public class MonsterTrackerContext(DbContextOptions<MonsterTrackerContext> options) : DbContext(options)
{
    public DbSet<Catalogo> Catalogo => Set<Catalogo>();
    public DbSet<Nutricion> Nutricion => Set<Nutricion>();
    public DbSet<Consumo> Consumos => Set<Consumo>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Catalogo>(entity =>
        {
            entity.ToTable("Catalogo");

            entity.Property(c => c.Nombre).IsRequired();

            // UNIQUE pero nullable: hay variantes de sabor/país conocidas sin barcode
            // confirmado todavía. SQLite/SQL Server permiten varios NULL bajo un índice único.
            entity.HasIndex(c => c.Barcode).IsUnique();

            entity.HasOne(c => c.Nutricion)
                  .WithOne(n => n.Catalogo)
                  .HasForeignKey<Nutricion>(n => n.IdMonster);

            // Restrict, no Cascade (el valor por defecto de EF Core): borrar un producto del
            // catálogo no debe arrastrar en silencio el historial de consumos asociado — la app
            // existe justo para conservar ese historial. Si hace falta borrar un Catalogo, antes
            // hay que reasignar o borrar explícitamente sus Consumos.
            entity.HasMany(c => c.Consumos)
                  .WithOne(co => co.Catalogo)
                  .HasForeignKey(co => co.IdMonster)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Nutricion>(entity =>
        {
            entity.ToTable("Nutricion");

            // 1-a-1 real: un Catalogo no puede tener más de una ficha nutricional.
            entity.HasIndex(n => n.IdMonster).IsUnique();
        });

        modelBuilder.Entity<Consumo>(entity =>
        {
            entity.ToTable("Consumos");

            entity.Property(c => c.Cantidad).HasDefaultValue(1);

            // Todas las consultas de mapa de calor / rango de fechas filtran u ordenan por esto.
            entity.HasIndex(c => c.FechaConsumo);
            entity.HasIndex(c => c.IdMonster);
        });
    }
}
