import type {ImageSourcePropType} from 'react-native';
import {getDatabase} from './db';
import type {ConsumoResponse} from '../services/consumoApi';
import imagenesMonster from '../assets/imagenesMonster';

export type ConsumoConSabor = ConsumoResponse & {
  sabor: string | null;
};

export type UltimosConsumos = ConsumoConSabor & {
  imagen: ImageSourcePropType | null;
  cafeina: number | null;
  azucar: number | null;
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

/** Borra una entrada del historial de consumos de la BD del teléfono. */
export async function deleteConsumoLocal(idConsumo: number): Promise<void> {
  const db = await getDatabase();

  const [existe] = await db.executeSql('SELECT Id FROM Consumos WHERE Id = ?', [idConsumo]);
  if (existe.rows.length === 0) {
    throw new Error(`No existe ningún consumo con id ${idConsumo} en el historial local`);
  }
  await db.executeSql('DELETE FROM Consumos WHERE Id = ?', [idConsumo]);
}

/** Edita el producto (idMonster) y la fecha de una entrada del historial. */
export async function updateConsumoLocal(idConsumo: number, idMonster: number, fecha: string): Promise<ConsumoResponse>{
  const db = await getDatabase();
  const [existe] = await db.executeSql('SELECT Cantidad FROM Consumos WHERE Id = ?', [idConsumo]);
  if (existe.rows.length === 0) {
    throw new Error(`No existe ningún consumo con id ${idConsumo} en el historial local`);
  }

  const [producto] = await db.executeSql('SELECT Id FROM Catalogo WHERE Id = ?', [idMonster]);
  if (producto.rows.length === 0) {
    throw new Error(`No existe ningún producto con id ${idMonster} en el catálogo local`);
  }

  const fechaConsumo = new Date(fecha).toISOString();
  await db.executeSql(`
    UPDATE Consumos
    SET IdMonster = ?, FechaConsumo = ?
    WHERE Id = ?`,
    [idMonster, fechaConsumo, idConsumo]
  );

  return {
    id: idConsumo,
    idMonster,
    cantidad: existe.rows.item(0).Cantidad,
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

export async function getResumenConsumoHoy(): Promise<{cafeinaMg: number; azucarG: number}> {
  const inicioHoy = new Date();
  inicioHoy.setHours(0, 0, 0, 0);
  const hoy = inicioHoy.toISOString(); // inicio del día de hoy
  const manana = new Date(inicioHoy.getTime() + 24 * 60 * 60 * 1000).toISOString();

  const db = await getDatabase();
  const [result] = await db.executeSql(`
    SELECT
      SUM(n.Cafeina * c.Cantidad) AS CafeinaMg,
      SUM(n.Azucar * c.Cantidad) AS AzucarG
    FROM Consumos c
    JOIN Nutricion n ON n.IdMonster = c.IdMonster
    WHERE c.FechaConsumo >= ? AND c.FechaConsumo < ?
  `, [hoy, manana]);

  return {
    cafeinaMg: result.rows.item(0).CafeinaMg ?? 0,
    azucarG: result.rows.item(0).AzucarG ?? 0
  }
}


export async function getConsumoPorFecha(inicio: string, fin: string): Promise<{date: string; count: number}[]> {
  const db = await getDatabase();
  const [result] = await db.executeSql(`
    SELECT DATE(FechaConsumo) AS date, COUNT(*) AS count
    FROM Consumos
    WHERE FechaConsumo >= ? AND FechaConsumo < ?
    GROUP BY DATE(FechaConsumo)
    ORDER BY DATE(FechaConsumo) ASC
  `, [inicio, fin]);
  
  const consumosPorFecha: {date: string; count: number}[] = [];
  for (let i = 0; i < result.rows.length; i++) {
    const row = result.rows.item(i);
    consumosPorFecha.push({
      date: row.date,
      count: row.count,
    });
  }
  return consumosPorFecha;
}

export async function getUltimosConsumos(limit: number = 5): Promise<UltimosConsumos[]> {
  const db = await getDatabase();
  const [result] = await db.executeSql(`
    SELECT c.Id, c.IdMonster, c.FechaConsumo, c.Cantidad, n.Cafeina, n.Azucar, cat.Sabor
    FROM Consumos c
    JOIN Catalogo cat ON cat.Id = c.IdMonster
    JOIN Nutricion n ON n.IdMonster = c.IdMonster
    ORDER BY c.FechaConsumo DESC
    LIMIT ?
  `, [limit]);

  const consumos: UltimosConsumos[] = [];
  for (let i = 0; i < result.rows.length; i++) {
    const row = result.rows.item(i);
    consumos.push({
      id: row.Id,
      idMonster: row.IdMonster,
      cantidad: row.Cantidad,
      fechaConsumo: row.FechaConsumo,
      sabor: row.Sabor,
      cafeina: row.Cafeina,
      azucar: row.Azucar,
      imagen: imagenesMonster[row.Sabor] ?? null,
    });
  }
  return consumos;
}