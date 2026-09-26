using Microsoft.EntityFrameworkCore;
using MonsterTracker.Api.Data;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

builder.Services.AddDbContext<MonsterTrackerContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("MonsterTracker")));

var app = builder.Build();

// "dotnet run -- seed [archivo.json]": importa Seed/<archivo.json> (por defecto
// monster_products_consolidated.json) a la BD y sale, sin arrancar el servidor.
// Repetible — no hace nada si Catalogo ya tiene datos.
if (args.Contains("seed"))
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<MonsterTrackerContext>();
    var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
    var seedFileName = args.SkipWhile(a => a != "seed").Skip(1).FirstOrDefault()
                        ?? "monster_products_consolidated.json";
    var seedPath = Path.Combine(AppContext.BaseDirectory, "Seed", seedFileName);

    await CatalogSeeder.SeedAsync(db, seedPath, logger);
    return;
}

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();
