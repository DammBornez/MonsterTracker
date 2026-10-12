/**
 * Precarga el catálogo verificado (Alcampo/Carrefour, 26 productos) en el
 * primer arranque de la app. No hace nada si Catalogo ya tiene datos —
 * mismo criterio que CatalogSeeder.cs en el backend de curación.
 */

import {SQLiteDatabase} from 'react-native-sqlite-storage';
import catalogoSeed from '../assets/data/catalogo-seed.json';

type SeedRow = {
  id: number;
  nombre: string;
  sabor: string | null;
  categoria: string | null;
  pais: string | null;
  barcode: string | null;
  descripcion: string | null;
  descripcionFuenteUrl: string | null;
  notas: string | null;
  precio: number | null;
  moneda: string | null;
  cafeina: number | null;
  azucar: number | null;
  calorias: number | null;
  sodio: number | null;
  taurina: number | null;
  nutrientesExtraJson: string | null;
  servingSizeMl: number | null;
};

/** Aplica la categoría de la semilla a las filas ya existentes del catálogo.
 *  importSeedIfEmpty no toca una BD ya poblada, así que sin esto los móviles
 *  con catálogo previo se quedarían con Categoria = NULL. Idempotente. */
export async function syncCategoriasFromSeed(db: SQLiteDatabase): Promise<void> {
  const productos = (catalogoSeed as SeedRow[]).filter(p => p.categoria);

  // Mismo motivo que en importSeedIfEmpty: encolar de forma síncrona.
  await db.transaction(tx => {
    productos.forEach(p => {
      tx.executeSql(
        `UPDATE Catalogo SET Categoria = ? WHERE Id = ? AND IFNULL(Categoria, '') <> ?`,
        [p.categoria, p.id, p.categoria],
      );
    });
  });
}

export async function importSeedIfEmpty(db: SQLiteDatabase): Promise<void> {
  const [result] = await db.executeSql('SELECT COUNT(*) as total FROM Catalogo');
  const total = result.rows.item(0).total as number;
  if (total > 0) {
    return;
  }

  const productos = catalogoSeed as SeedRow[];

  // Importante: `scope` debe encolar las sentencias de forma SÍNCRONA (sin
  // await dentro del bucle) — react-native-sqlite-storage sigue la semántica
  // de WebSQL y da la transacción por finalizada en cuanto `scope` termina
  // de ejecutarse de forma síncrona. Un `await` aquí dentro corta el bucle
  // a mitad y el resto de inserts fallan con "transaction already finalized".
  await db.transaction(tx => {
    productos.forEach(p => {
      tx.executeSql(
        `INSERT INTO Catalogo
          (Id, Nombre, Sabor, Categoria, Pais, Barcode, Descripcion, DescripcionFuenteUrl, Notas, Precio, Moneda)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.id,
          p.nombre,
          p.sabor,
          p.categoria,
          p.pais,
          p.barcode,
          p.descripcion,
          p.descripcionFuenteUrl,
          p.notas,
          p.precio,
          p.moneda,
        ],
      );
      tx.executeSql(
        `INSERT INTO Nutricion
          (IdMonster, Cafeina, Azucar, Calorias, Sodio, Taurina, NutrientesExtraJson, ServingSizeMl)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [p.id, p.cafeina, p.azucar, p.calorias, p.sodio, p.taurina, p.nutrientesExtraJson, p.servingSizeMl],
      );
    });
  });
}
