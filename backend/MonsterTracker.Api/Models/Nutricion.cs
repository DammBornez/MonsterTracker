namespace MonsterTracker.Api.Models;

/// <summary>
/// Ficha nutricional de un producto del catálogo — relación 1 a 1 con <see cref="Catalogo"/>.
/// Todos los valores nutricionales son opcionales para permitir el alta rápida de un producto
/// (por escaneo o manual) antes de completar su ficha nutricional.
/// </summary>
public class Nutricion
{
    public int Id { get; set; }

    /// <summary>FK a Catalogo.Id — nombre alineado con el resto de la documentación del proyecto.</summary>
    public int IdMonster { get; set; }

    public Catalogo? Catalogo { get; set; }

    /// <summary>mg por lata (tamaño de referencia: <see cref="ServingSizeMl"/>).</summary>
    public decimal? Cafeina { get; set; }

    /// <summary>g por lata.</summary>
    public decimal? Azucar { get; set; }

    /// <summary>kcal por lata.</summary>
    public decimal? Calorias { get; set; }

    /// <summary>
    /// Sodio en mg — no "sal": las fuentes (Open Food Facts, USDA, oficial) dan sodio,
    /// no el equivalente en sal/NaCl, y no se convierte para no introducir un dato estimado.
    /// </summary>
    public decimal? Sodio { get; set; }

    /// <summary>mg por lata — ingrediente característico de los energéticos.</summary>
    public decimal? Taurina { get; set; }

    /// <summary>
    /// JSON libre para nutrientes secundarios que varían mucho de un producto a otro
    /// (vitaminas, minerales, aminoácidos, ginseng, guaraná, L-carnitina...) — sin columna
    /// propia por cada uno, ya que las claves difieren de una fuente/producto a otro.
    /// </summary>
    public string? NutrientesExtraJson { get; set; }

    /// <summary>
    /// Tamaño de referencia en ml al que corresponden los valores de arriba —
    /// imprescindible para que los valores nutricionales tengan sentido.
    /// </summary>
    public int? ServingSizeMl { get; set; }
}
