import {getDatabase} from './db';
import type {CatalogoResponse, NutricionResponse} from '../services/catalogApi';

function mapRowToCatalogoResponse(row: any): CatalogoResponse {
  const tieneNutricion = row.Cafeina !== null || row.Azucar !== null || row.Calorias !== null
    || row.Sodio !== null || row.Taurina !== null || row.NutrientesExtraJson !== null
    || row.ServingSizeMl !== null;

  const nutricion: NutricionResponse | null = tieneNutricion
    ? {
        cafeina: row.Cafeina,
        azucar: row.Azucar,
        calorias: row.Calorias,
        sodio: row.Sodio,
        taurina: row.Taurina,
        nutrientesExtraJson: row.NutrientesExtraJson,
        servingSizeMl: row.ServingSizeMl,
      }
    : null;

  return {
    id: row.Id,
    nombre: row.Nombre,
    sabor: row.Sabor,
    categoria: row.Categoria,
    pais: row.Pais,
    barcode: row.Barcode,
    descripcion: row.Descripcion,
    descripcionFuenteUrl: row.DescripcionFuenteUrl,
    notas: row.Notas,
    precio: row.Precio,
    moneda: row.Moneda,
    nutricion,
  };
}

/** Equivalente local de fetchCatalogoByBarcode (catalogApi.ts) — misma firma,
 *  consulta la BD del teléfono en vez de la API remota. */
export async function fetchCatalogoByBarcodeLocal(barcode: string): Promise<CatalogoResponse | null> {
  const db = await getDatabase();

  const [result] = await db.executeSql(
    `SELECT c.Id, c.Nombre, c.Sabor, c.Categoria, c.Pais, c.Barcode, c.Descripcion,
            c.DescripcionFuenteUrl, c.Notas, c.Precio, c.Moneda,
            n.Cafeina, n.Azucar, n.Calorias, n.Sodio, n.Taurina, n.NutrientesExtraJson, n.ServingSizeMl
     FROM Catalogo c
     LEFT JOIN Nutricion n ON n.IdMonster = c.Id
     WHERE c.Barcode = ?`,
    [barcode],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapRowToCatalogoResponse(result.rows.item(0));
}
