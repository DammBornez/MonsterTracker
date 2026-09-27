import {getDatabase} from './db';
import type {ConsumoResponse} from '../services/consumoApi';

export type ConsumoConSabor = ConsumoResponse & {
  sabor: string | null;
};

/** Equivalente local de postConsumo (consumoApi.ts) — misma firma, inserta
 *  en la BD del teléfono en vez de llamar a la API remota. */
export async function postConsumoLocal(idMonster: number, cantidad: number = 1): Promise<ConsumoResponse> {
  const db = await getDatabase();

  const [existe] = await db.executeSql('SELECT Id FROM Catalogo WHERE Id = ?', [idMonster]);
  if (existe.rows.length === 0) {
    throw new Error(`No existe ningún producto con id ${idMonster} en el catálogo local`);
  }

  const fechaConsumo = new Date().toISOString();
  const [result] = await db.executeSql(
    'INSERT INTO Consumos (IdMonster, FechaConsumo, Cantidad) VALUES (?, ?, ?)',
    [idMonster, fechaConsumo, cantidad],
  );

  return {
    id: result.insertId,
    idMonster,
    cantidad,
    fechaConsumo,
  };
}

/** Equivalente local de getConsumos (consumoApi.ts) — misma firma más el
 *  sabor (join con Catalogo), lee de la BD del teléfono en vez de la API
 *  remota. Orden: más reciente primero. */
export async function getConsumosLocal(): Promise<ConsumoConSabor[]> {
  const db = await getDatabase();

  const [result] = await db.executeSql(`
    SELECT c.Id, c.IdMonster, c.FechaConsumo, c.Cantidad, cat.Sabor
    FROM Consumos c
    JOIN Catalogo cat ON cat.Id = c.IdMonster
    ORDER BY c.FechaConsumo DESC
  `);

  const consumos: ConsumoConSabor[] = [];
  for (let i = 0; i < result.rows.length; i++) {
    const row = result.rows.item(i);
    consumos.push({
      id: row.Id,
      idMonster: row.IdMonster,
      cantidad: row.Cantidad,
      fechaConsumo: row.FechaConsumo,
      sabor: row.Sabor,
    });
  }
  return consumos;
}
