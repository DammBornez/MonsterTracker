namespace MonsterTracker.Api.Dtos;

public class ConsumoResponse
{
    public int Id { get; set; }
    public int IdMonster { get; set; }
    public int Cantidad { get; set; }
    public DateTime FechaConsumo { get; set; }
}