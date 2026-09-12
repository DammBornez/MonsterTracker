using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using MonsterTracker.Api.Models;
using MonsterTracker.Api.Seed;

namespace MonsterTracker.Api.Data;

/// <summary>
/// Importa la semilla real del catálogo (<c>Seed/monster_products_consolidated.json</c>)
/// a <see cref="Catalogo"/>/<see cref="Nutricion"/>. Repetible: si <c>Catalogo</c> ya tiene
/// filas, no hace nada (evita duplicar al volver a ejecutar "dotnet run -- seed").
/// </summary>
public static class CatalogSeeder
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true,
    };

    public static async Task SeedAsync(MonsterTrackerContext db, string jsonPath, ILogger logger)
    {
        if (await db.Catalogo.AnyAsync())
        {
            logger.LogInformation("Catalogo ya tiene datos — no se reimporta la semilla.");
            return;
        }

        if (!File.Exists(jsonPath))
        {
            logger.LogWarning("No se encontró el JSON de semilla en {Path}.", jsonPath);
            return;
        }

        var json = await File.ReadAllTextAsync(jsonPath);
        var products = JsonSerializer.Deserialize<List<SeedProductDto>>(json, JsonOptions)
                       ?? [];

        logger.LogInformation("Semilla leída: {Count} entradas.", products.Count);

        // La semilla trae ~3 pares que comparten el mismo barcode (mismo producto con dos
        // nombres — renombrado de línea, ficha en dos idiomas...). Insertarlos tal cual
        // rompería la UNIQUE de Barcode, así que se fusionan primero.
        var conBarcode = new List<(string BarcodeNormalizado, SeedProductDto Dto)>();
        var sinBarcode = new List<SeedProductDto>();

        foreach (var dto in products)
        {
            var normalizado = NormalizarBarcode(dto.Barcode, dto.BarcodeType);
            if (normalizado is not null)
                conBarcode.Add((normalizado, dto));
            else
                sinBarcode.Add(dto);
        }

        var mergedConBarcode = conBarcode
            .GroupBy(x => x.BarcodeNormalizado)
            .Select(g => Fusionar(g.Key, [.. g.Select(x => x.Dto)]))
            .ToList();

        var todas = mergedConBarcode
            .Concat(sinBarcode.Select(dto => Fusionar(null, [dto])))
            .ToList();

        var duplicadosFusionados = conBarcode.Count - mergedConBarcode.Count;
        if (duplicadosFusionados > 0)
            logger.LogInformation("Fusionadas {N} entradas duplicadas por barcode compartido.", duplicadosFusionados);

        foreach (var producto in todas)
        {
            var catalogo = new Catalogo
            {
                Nombre = producto.Nombre,
                Sabor = producto.Sabor,
                Pais = producto.Pais,
                Barcode = producto.Barcode,
                Descripcion = producto.Descripcion,
                DescripcionFuenteUrl = producto.DescripcionFuenteUrl,
                Notas = producto.Notas,
            };
            db.Catalogo.Add(catalogo);

            catalogo.Nutricion = new Nutricion
            {
                Cafeina = producto.Cafeina,
                Azucar = producto.Azucar,
                Calorias = producto.Calorias,
                Sodio = producto.Sodio,
                Taurina = producto.Taurina,
                NutrientesExtraJson = producto.NutrientesExtraJson,
                ServingSizeMl = producto.ServingSizeMl,
            };
        }

        await db.SaveChangesAsync();
        logger.LogInformation("Semilla importada: {Count} productos en Catalogo.", todas.Count);
    }

    /// <summary>
    /// UPC-A (12 dígitos) se guarda como EAN-13 añadiendo un cero a la izquierda —
    /// misma regla ya usada por el escáner en la app móvil, para no tener dos formatos
    /// de barcode distintos apuntando al mismo producto.
    /// </summary>
    private static string? NormalizarBarcode(string? barcode, string? barcodeType)
    {
        if (string.IsNullOrWhiteSpace(barcode))
            return null;

        return barcodeType == "UPC-A" && barcode.Length == 12
            ? "0" + barcode
            : barcode;
    }

    private record ProductoFusionado(
        string Nombre, string? Sabor, string? Pais, string? Barcode,
        string? Descripcion, string? DescripcionFuenteUrl, string? Notas,
        decimal? Cafeina, decimal? Azucar, decimal? Calorias, decimal? Sodio, decimal? Taurina,
        string? NutrientesExtraJson, int? ServingSizeMl);

    /// <summary>
    /// Combina uno o varios DTOs del mismo producto (mismo barcode) en una única fila:
    /// se queda con el primer valor no nulo de cada campo, en el orden en que aparecen en
    /// la semilla, y deja constancia de los nombres alternativos fusionados en Notas.
    /// </summary>
    private static ProductoFusionado Fusionar(string? barcode, IReadOnlyList<SeedProductDto> grupo)
    {
        var primero = grupo[0];
        var nombresAlternativos = grupo.Skip(1).Select(d => d.Name).ToList();

        var notas = string.IsNullOrWhiteSpace(primero.Notes) ? null : primero.Notes;
        if (nombresAlternativos.Count > 0)
        {
            var aviso = $"También listado en la semilla como: {string.Join(", ", nombresAlternativos)}.";
            notas = string.IsNullOrWhiteSpace(notas) ? aviso : $"{notas} {aviso}";
        }

        string? otherNutrientsJson = null;
        foreach (var dto in grupo)
        {
            if (dto.OtherNutrients is { } el && el.ValueKind == JsonValueKind.Object && el.EnumerateObject().Any())
            {
                otherNutrientsJson = el.GetRawText();
                break;
            }
        }

        return new ProductoFusionado(
            Nombre: primero.Name,
            Sabor: grupo.Select(d => d.Flavor).FirstOrDefault(v => !string.IsNullOrWhiteSpace(v)),
            Pais: grupo.Select(d => d.Country).FirstOrDefault(v => !string.IsNullOrWhiteSpace(v)),
            Barcode: barcode,
            Descripcion: grupo.Select(d => d.Description).FirstOrDefault(v => !string.IsNullOrWhiteSpace(v)),
            DescripcionFuenteUrl: grupo.Select(d => d.DescriptionSourceUrl).FirstOrDefault(v => !string.IsNullOrWhiteSpace(v)),
            Notas: notas,
            Cafeina: grupo.Select(d => d.CaffeineMg).FirstOrDefault(v => v is not null),
            Azucar: grupo.Select(d => d.SugarG).FirstOrDefault(v => v is not null),
            Calorias: grupo.Select(d => d.Calories).FirstOrDefault(v => v is not null),
            Sodio: grupo.Select(d => d.SodiumMg).FirstOrDefault(v => v is not null),
            Taurina: grupo.Select(d => d.TaurineMg).FirstOrDefault(v => v is not null),
            NutrientesExtraJson: otherNutrientsJson,
            ServingSizeMl: grupo.Select(d => d.ServingSizeMl).FirstOrDefault(v => v is not null)
        );
    }
}
