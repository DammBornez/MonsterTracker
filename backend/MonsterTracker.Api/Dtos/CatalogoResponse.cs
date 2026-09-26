namespace MonsterTracker.Api.Dtos;

/// <summary>
/// Forma de respuesta pública de un producto del catálogo — separada de la entidad
/// de EF Core para no exponer la referencia circular Catalogo.Nutricion.Catalogo
/// (rompía la serialización JSON, ver CatalogController).
/// </summary>
public class CatalogoResponse
{
    public int Id { get; set; }
    public required string Nombre { get; set; }
    public string? Sabor { get; set; }
    public string? Categoria { get; set; }
    public string? Pais { get; set; }
    public string? Barcode { get; set; }
    public string? Descripcion { get; set; }
    public string? DescripcionFuenteUrl { get; set; }
    public string? Notas { get; set; }
    public decimal? Precio { get; set; }
    public string? Moneda { get; set; }
    public NutricionResponse? Nutricion { get; set; }
}

public class NutricionResponse
{
    public decimal? Cafeina { get; set; }
    public decimal? Azucar { get; set; }
    public decimal? Calorias { get; set; }
    public decimal? Sodio { get; set; }
    public decimal? Taurina { get; set; }
    public string? NutrientesExtraJson { get; set; }
    public int? ServingSizeMl { get; set; }
}
