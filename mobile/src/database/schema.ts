/**
 * Esquema de la BD local del móvil — mismas tablas y campos que el backend
 * (MonsterTrackerContext.cs), pero SQLite embebido en el teléfono en vez de
 * la API remota (ver Decisión 2026-09-26 en CLAUDE.md).
 */

import {SQLiteDatabase} from 'react-native-sqlite-storage';

/** Los móviles que arrancaron con una versión anterior conservan DescripcionFuenteUrl,
 *  Precio y Moneda en Catalogo. Se reconstruye la tabla sin ellas en vez de usar
 *  ALTER TABLE ... DROP COLUMN, que exige SQLite >= 3.35 y no sabemos qué versión
 *  trae cada Android. Si las columnas ya no están, no hace nada. */
async function quitarColumnasObsoletasDeCatalogo(db: SQLiteDatabase): Promise<void> {
  const [info] = await db.executeSql('PRAGMA table_info(Catalogo)');
  const columnas = new Set<string>();
  for (let i = 0; i < info.rows.length; i++) {
    columnas.add(info.rows.item(i).name as string);
  }
  if (!columnas.has('DescripcionFuenteUrl') && !columnas.has('Precio') && !columnas.has('Moneda')) {
    return;
  }

  // Receta oficial de SQLite para cambiar una tabla: FKs fuera (no se puede dentro de
  // una transacción), y crear-copiar-borrar-renombrar dentro de una sola transacción.
  // Se encolan de forma síncrona (ver nota en seedImport.ts).
  await db.executeSql('PRAGMA foreign_keys = OFF');
  await db.transaction(tx => {
    tx.executeSql(`
      CREATE TABLE Catalogo_nueva (
        Id INTEGER PRIMARY KEY,
        Nombre TEXT NOT NULL,
        Sabor TEXT,
        Categoria TEXT,
        Pais TEXT,
        Barcode TEXT UNIQUE,
        Descripcion TEXT,
        Notas TEXT
      )
    `);
    tx.executeSql(`
      INSERT INTO Catalogo_nueva (Id, Nombre, Sabor, Categoria, Pais, Barcode, Descripcion, Notas)
      SELECT Id, Nombre, Sabor, Categoria, Pais, Barcode, Descripcion, Notas FROM Catalogo
    `);
    tx.executeSql('DROP TABLE Catalogo');
    tx.executeSql('ALTER TABLE Catalogo_nueva RENAME TO Catalogo');
  });
}

export async function runMigrations(db: SQLiteDatabase): Promise<void> {
  await db.executeSql(`
    CREATE TABLE IF NOT EXISTS Catalogo (
      Id INTEGER PRIMARY KEY,
      Nombre TEXT NOT NULL,
      Sabor TEXT,
      Categoria TEXT,
      Pais TEXT,
      Barcode TEXT UNIQUE,
      Descripcion TEXT,
      Notas TEXT
    );
  `);

  await quitarColumnasObsoletasDeCatalogo(db);

  await db.executeSql(`
    CREATE TABLE IF NOT EXISTS Nutricion (
      Id INTEGER PRIMARY KEY AUTOINCREMENT,
      IdMonster INTEGER NOT NULL UNIQUE REFERENCES Catalogo (Id),
      Cafeina REAL,
      Azucar REAL,
      Calorias REAL,
      Sodio REAL,
      Taurina REAL,
      NutrientesExtraJson TEXT,
      ServingSizeMl INTEGER
    );
  `);

  await db.executeSql(`
    CREATE TABLE IF NOT EXISTS Consumos (
      Id INTEGER PRIMARY KEY AUTOINCREMENT,
      IdMonster INTEGER NOT NULL REFERENCES Catalogo (Id),
      FechaConsumo TEXT NOT NULL,
      Cantidad INTEGER NOT NULL DEFAULT 1
    );
  `);

  await db.executeSql('CREATE INDEX IF NOT EXISTS IX_Consumos_FechaConsumo ON Consumos (FechaConsumo);');
  await db.executeSql('CREATE INDEX IF NOT EXISTS IX_Consumos_IdMonster ON Consumos (IdMonster);');
}
