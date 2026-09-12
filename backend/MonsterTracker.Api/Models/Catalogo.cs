namespace MonsterTracker.Api.Models;

/// <summary>
/// Una lata/variante concreta de Monster: sabor + tamaño + país/mercado.
/// El mismo sabor en dos países, o el mismo sabor en dos tamaños, son filas distintas.
/// </summary>
public class Catalogo
{
    public int Id { get; set; }

    /// <summary>Nombre comercial completo (ej. "Monster Energy Original Green").</summary>
    public required string Nombre { get; set; }

    /// <summary>Nombre normalizado del sabor (ej. "Original Green") — clave para agrupar
    /// variantes de tamaño/país del mismo sabor en gráficas "por tipo de Monster".</summary>
    public string? Sabor { get; set; }

    /// <summary>Línea de producto (Original, Ultra, Java Monster, Rehab Monster...).</summary>
    public string? Categoria { get; set; }

    /// <summary>País/mercado de venta.</summary>
    public string? Pais { get; set; }

    /// <summary>
    /// Código de barras normalizado a EAN-13 (UPC-A de 12 dígitos con un cero a la izquierda).
    /// Nullable: hay variantes de sabor/país conocidas pero con barcode aún sin confirmar
    /// (pendientes de completar vía el flujo de catálogo completable).
    /// </summary>
    public string? Barcode { get; set; }

    /// <summary>Texto genérico/de marketing del producto.</summary>
    public string? Descripcion { get; set; }

    public string? DescripcionFuenteUrl { get; set; }

    /// <summary>Avisos de fiabilidad del dato (ej. discrepancias entre fuentes al dar de alta).</summary>
    public string? Notas { get; set; }

    /// <summary>Precio de referencia, para el gasto acumulado (opcional).</summary>
    public decimal? Precio { get; set; }

    public string? Moneda { get; set; }

    public Nutricion? Nutricion { get; set; }

    public ICollection<Consumo> Consumos { get; set; } = new List<Consumo>();
}
