/**
 * Precarga el catálogo verificado (Alcampo/Carrefour/Mercadona) en el
 * primer arranque de la app. No hace nada si Catalogo ya tiene datos —
 * mismo criterio que CatalogSeeder.cs en el backend de curación.
 */

import {SQLiteDatabase, Transaction} from 'react-native-sqlite-storage';
import catalogoSeed from '../assets/data/catalogo-seed.json';

type SeedRow = {
  id: number;
  nombre: string;
  sabor: string | null;
  categoria: string | null;
  pais: string | null;
  barcode: string | null;
  descripcion: string | null;
  notas: string | null;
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

/** Aplica la descripción de la semilla a las filas ya existentes del catálogo.
 *  Mismo motivo que syncCategoriasFromSeed: importSeedIfEmpty no toca una BD ya
 *  poblada. Solo escribe las que traen texto, y deja a null las que no (ej. sin
 *  ficha oficial todavía). Idempotente. */
export async function syncDescripcionesFromSeed(db: SQLiteDatabase): Promise<void> {
  const productos = (catalogoSeed as SeedRow[]).filter(p => p.descripcion);

  await db.transaction(tx => {
    productos.forEach(p => {
      tx.executeSql(
        `UPDATE Catalogo SET Descripcion = ? WHERE Id = ? AND IFNULL(Descripcion, '') <> ?`,
        [p.descripcion, p.id, p.descripcion],
      );
    });
  });
}

/** Inserta los productos de la semilla que aún no existen en la BD (por Id).
 *  importSeedIfEmpty no toca una BD ya poblada, así que sin esto los productos
 *  añadidos a la semilla después del primer arranque nunca llegarían a esos
 *  móviles. No modifica filas existentes. Idempotente. */
export async function syncNuevosProductosFromSeed(db: SQLiteDatabase): Promise<void> {
  const [result] = await db.executeSql('SELECT Id FROM Catalogo');
  const existentes = new Set<number>();
  for (let i = 0; i < result.rows.length; i++) {
    existentes.add(result.rows.item(i).Id as number);
  }
  const nuevos = (catalogoSeed as SeedRow[]).filter(p => !existentes.has(p.id));
  if (nuevos.length === 0) {
    return;
  }

  // Mismo motivo que en importSeedIfEmpty: encolar de forma síncrona.
  await db.transaction(tx => {
    nuevos.forEach(p => insertProducto(tx, p));
  });
}

function insertProducto(tx: Transaction, p: SeedRow): void {
  tx.executeSql(
    `INSERT INTO Catalogo
      (Id, Nombre, Sabor, Categoria, Pais, Barcode, Descripcion, Notas)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [p.id, p.nombre, p.sabor, p.categoria, p.pais, p.barcode, p.descripcion, p.notas],
  );
  tx.executeSql(
    `INSERT INTO Nutricion
      (IdMonster, Cafeina, Azucar, Calorias, Sodio, Taurina, NutrientesExtraJson, ServingSizeMl)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [p.id, p.cafeina, p.azucar, p.calorias, p.sodio, p.taurina, p.nutrientesExtraJson, p.servingSizeMl],
  );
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
    productos.forEach(p => insertProducto(tx, p));
  });
}
