namespace MonsterTracker.Api.Models;

/// <summary>
/// Un registro de consumo: "el usuario se bebió N latas de este producto en esta fecha".
/// App de un único usuario local, sin login — no hay una FK a ninguna entidad de usuario.
/// </summary>
public class Consumo
{
    public int Id { get; set; }

    /// <summary>FK a Catalogo.Id.</summary>
    public int IdMonster { get; set; }

    public Catalogo? Catalogo { get; set; }

    public DateTime FechaConsumo { get; set; }

    /// <summary>Nº de latas de este registro (cubre packs registrados de una vez).</summary>
    public int Cantidad { get; set; } = 1;
}
