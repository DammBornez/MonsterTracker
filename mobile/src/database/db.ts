/**
 * Punto de acceso a la BD local SQLite del teléfono. `getDatabase()` abre
 * la conexión, crea el esquema y precarga el catálogo la primera vez —
 * las siguientes llamadas reutilizan la misma conexión ya inicializada.
 *
 * Ver Decisión 2026-09-26 en CLAUDE.md: la app ya no depende de la API .NET
 * remota para el uso diario, todo vive aquí.
 */

import SQLite, {SQLiteDatabase} from 'react-native-sqlite-storage';
import {runMigrations} from './schema';
import {
  importSeedIfEmpty,
  syncCategoriasFromSeed,
  syncDescripcionesFromSeed,
  syncNuevosProductosFromSeed,
} from './seedImport';

SQLite.enablePromise(true);

let dbInstance: SQLiteDatabase | null = null;
let initPromise: Promise<SQLiteDatabase> | null = null;

async function openAndInit(): Promise<SQLiteDatabase> {
  const db = await SQLite.openDatabase({name: 'monstertracker.db', location: 'default'});
  await runMigrations(db);
  await importSeedIfEmpty(db);
  await syncNuevosProductosFromSeed(db);
  await syncCategoriasFromSeed(db);
  await syncDescripcionesFromSeed(db);
  return db;
}

export function getDatabase(): Promise<SQLiteDatabase> {
  if (dbInstance) {
    return Promise.resolve(dbInstance);
  }
  if (!initPromise) {
    initPromise = openAndInit().then(db => {
      dbInstance = db;
      return db;
    });
  }
  return initPromise;
}

/** SOLO PARA PRUEBAS: borra las tablas locales y las vuelve a crear con el
 *  catálogo de semilla, como si fuera un primer arranque. No usar en producción. */
export async function resetDatabaseForTesting(): Promise<void> {
  const db = await getDatabase();
  await db.executeSql('DROP TABLE IF EXISTS Consumos;');
  await db.executeSql('DROP TABLE IF EXISTS Nutricion;');
  await db.executeSql('DROP TABLE IF EXISTS Catalogo;');
  await runMigrations(db);
  await importSeedIfEmpty(db);
}
