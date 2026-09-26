using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MonsterTracker.Api.Data;
using MonsterTracker.Api.Dtos;
using MonsterTracker.Api.Models;

namespace MonsterTracker.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ConsumoController(MonsterTrackerContext context) : ControllerBase
    {
        [HttpPost]
        public async Task<ActionResult> PostConsumo(ConsumoRequest request)
        {
            var producto = await context.Catalogo.FindAsync(request.IdMonster);
            if (producto is null)
            {
                return NotFound();
            }

            var nuevoConsumo = new Consumo
            {
                IdMonster = request.IdMonster,
                Cantidad = request.Cantidad ?? 1,
                FechaConsumo = request.FechaConsumo ?? DateTime.UtcNow,
            };

            context.Consumos.Add(nuevoConsumo);
            await context.SaveChangesAsync();

            var response = new ConsumoResponse
            {
                Id = nuevoConsumo.Id,
                IdMonster = nuevoConsumo.IdMonster,
                Cantidad = nuevoConsumo.Cantidad,
                FechaConsumo = nuevoConsumo.FechaConsumo,
            };

            return Ok(response);
        }

        [HttpGet]
        public async Task<ActionResult<ConsumoResponse[]>> GetConsumos()
        {
            var consumos = await context.Consumos
                .Select(c => new ConsumoResponse
                {
                    Id = c.Id,
                    IdMonster = c.IdMonster,
                    Cantidad = c.Cantidad,
                    FechaConsumo = c.FechaConsumo,
                })
                .ToListAsync();

            return Ok(consumos);
        }
    }
}