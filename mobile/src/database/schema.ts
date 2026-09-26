/**
 * Esquema de la BD local del móvil — mismas tablas y campos que el backend
 * (MonsterTrackerContext.cs), pero SQLite embebido en el teléfono en vez de
 * la API remota (ver Decisión 2026-09-26 en CLAUDE.md).
 */

import {SQLiteDatabase} from 'react-native-sqlite-storage';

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
      DescripcionFuenteUrl TEXT,
      Notas TEXT,
      Precio REAL,
      Moneda TEXT
    );
  `);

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
