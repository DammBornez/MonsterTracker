using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MonsterTracker.Api.Data;
using MonsterTracker.Api.Dtos;

namespace MonsterTracker.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CatalogController(MonsterTrackerContext context) : ControllerBase
    {
        [HttpGet("barcode/{barcode}")]
        public async Task<ActionResult<CatalogoResponse>> GetByBarcode(string barcode)
        {
            var producto = await context.Catalogo
                .Include(c => c.Nutricion)
                .FirstOrDefaultAsync(c => c.Barcode == barcode);

            if (producto is null)
            {
                return NotFound();
            }

            var response = new CatalogoResponse
            {
                Id = producto.Id,
                Nombre = producto.Nombre,
                Sabor = producto.Sabor,
                Categoria = producto.Categoria,
                Pais = producto.Pais,
                Barcode = producto.Barcode,
                Descripcion = producto.Descripcion,
                DescripcionFuenteUrl = producto.DescripcionFuenteUrl,
                Notas = producto.Notas,
                Precio = producto.Precio,
                Moneda = producto.Moneda,
                Nutricion = producto.Nutricion is null ? null : new NutricionResponse
                {
                    Cafeina = producto.Nutricion.Cafeina,
                    Azucar = producto.Nutricion.Azucar,
                    Calorias = producto.Nutricion.Calorias,
                    Sodio = producto.Nutricion.Sodio,
                    Taurina = producto.Nutricion.Taurina,
                    NutrientesExtraJson = producto.Nutricion.NutrientesExtraJson,
                    ServingSizeMl = producto.Nutricion.ServingSizeMl,
                },
            };

            return Ok(response);
        }
    }
}
