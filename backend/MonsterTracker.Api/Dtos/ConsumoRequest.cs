namespace MonsterTracker.Api.Dtos;

public class ConsumoRequest
{
    public required int IdMonster { get; set; }
    public int? Cantidad { get; set; }
    public DateTime? FechaConsumo { get; set; }
}