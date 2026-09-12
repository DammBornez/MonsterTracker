using System.Text.Json;

namespace MonsterTracker.Api.Seed;

/// <summary>
/// Forma cruda de cada entrada de <c>monster_products_consolidated.json</c>.
/// Deserializado con <c>PropertyNameCaseInsensitive = true</c> — el JSON usa camelCase.
/// <c>dataSources</c> del JSON no se mapea aquí a propósito: el detalle de qué fuente dio
/// cada campo se queda en el propio JSON de semilla, no pasa a la base de datos.
/// </summary>
public class SeedProductDto
{
    public string Name { get; set; } = "";
    public string? Flavor { get; set; }
    public string? Barcode { get; set; }
    public string? BarcodeType { get; set; }
    public string? Country { get; set; }
    public int? ServingSizeMl { get; set; }
    public decimal? Calories { get; set; }
    public decimal? SugarG { get; set; }
    public decimal? CaffeineMg { get; set; }
    public decimal? SodiumMg { get; set; }
    public decimal? TaurineMg { get; set; }

    /// <summary>Bolsa libre (vitaminas/minerales/aminoácidos/ginseng/guaraná...) — se guarda
    /// tal cual como texto JSON en Nutricion.NutrientesExtraJson, sin tipar sus claves.</summary>
    public JsonElement? OtherNutrients { get; set; }

    public string? Description { get; set; }
    public string? DescriptionSourceUrl { get; set; }
    public string? Notes { get; set; }
}
