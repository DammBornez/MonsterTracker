import type {ImageSourcePropType} from 'react-native';
import {getDatabase} from './db';
import type {ConsumoResponse} from '../services/consumoApi';
import imagenesMonster from '../assets/imagenesMonster';
import {CAFEINA_VIDA_MEDIA_H, CAFEINA_HORAS_ESTIMACION} from '../config/config';

export type ConsumoConSabor = ConsumoResponse & {
  sabor: string | null;
};

export type UltimosConsumos = ConsumoConSabor & {
  imagen: ImageSourcePropType | null;
  cafeina: number | null;
  azucar: number | null;
};

/** Una lata del mismo día que la entrada (incluida ella misma). */
export type LataDelDia = {
  id: number;
  sabor: string;
  fechaConsumo: string;   // ISO, igual que Consumos.FechaConsumo
  cafeinaMg: number;      // por lata × cantidad (0 si no hay dato)
  azucarG: number;
};

/** Datos de la vista Detalle de consumo (ConsumoDetailScreen). */
export type DetalleConsumo = {
  id: number;
  idMonster: number;
  fechaConsumo: string;
  sabor: string;
  categoria: string | null;
  cafeinaMg: number | null;           // de esta entrada (null = sin dato en Nutricion)
  azucarG: number | null;
  latasDelDia: LataDelDia[];          // todas las del día local, ordenadas por hora (e Id)
  fechaAnterior: string | null;       // consumo inmediatamente anterior (cualquier día); null = es la primera registrada
  numeroDelSabor: number;             // 1 = primera vez con ese producto
  cafeinaRestanteMg: number | null;   // estimación para entradas recientes; null = no se muestra
};

/** Detalle de una entrada del historial, o null si ya no existe (p. ej. se acaba de borrar). */
export async function getDetalleConsumo(idConsumo: number): Promise<DetalleConsumo | null> {
  const db = await getDatabase();

  // a. La entrada en sí
  const [entrada] = await db.executeSql(`
      SELECT con.Id, con.IdMonster, con.FechaConsumo, con.Cantidad, cat.Sabor, cat.Nombre, cat.Categoria, n.Cafeina, n.Azucar
      FROM Consumos con
      JOIN Catalogo cat ON cat.Id = con.IdMonster
      LEFT JOIN Nutricion n ON n.IdMonster = con.IdMonster
      WHERE con.Id = ?
  `, [idConsumo]);
  if (entrada.rows.length === 0) {
    return null;
  }

  const row = entrada.rows.item(0);
  const fechaConsumo = row.FechaConsumo;
  const idMonster = row.IdMonster;
  const id = row.Id;
  const sabor = row.Sabor ?? row.Nombre;
  const cafeinaMg = row.Cafeina == null ? null : row.Cafeina * row.Cantidad;
  const azucarG = row.Azucar == null ? null : row.Azucar * row.Cantidad;
  const categoria = row.Categoria;

  // b. Latas del mismo día (hora local), incluida esta
  const [latas] = await db.executeSql(`
    SELECT con.Id, con.FechaConsumo, con.Cantidad,
    COALESCE(cat.Sabor, cat.Nombre) AS Sabor,
    n.Cafeina, n.Azucar
    FROM Consumos con
    LEFT JOIN Catalogo cat ON cat.Id = con.IdMonster
    LEFT JOIN Nutricion n ON n.IdMonster = con.IdMonster
    WHERE DATE(con.FechaConsumo, 'localtime') = DATE(?, 'localtime')
    ORDER BY con.FechaConsumo, con.Id
  `, [fechaConsumo]);

  const latasDelDia: LataDelDia[] = [];
  for (let i = 0; i < latas.rows.length; i++) {
    const fila = latas.rows.item(i);
    latasDelDia.push({
      id: fila.Id,
      sabor: fila.Sabor,
      fechaConsumo: fila.FechaConsumo,
      cafeinaMg: (fila.Cafeina ?? 0) * fila.Cantidad,
      azucarG: (fila.Azucar ?? 0) * fila.Cantidad,
    });
  }

  // c. Consumo inmediatamente anterior (cualquier día). Con la misma fecha exacta
  //    (posible al editar) desempata el Id: cuenta como anterior la de Id menor.
  const [anterior] = await db.executeSql(`
    SELECT FechaConsumo
    FROM Consumos
    WHERE FechaConsumo < ? OR (FechaConsumo = ? AND Id < ?)
    ORDER BY FechaConsumo DESC, Id DESC
    LIMIT 1
  `, [fechaConsumo, fechaConsumo, id]);
  const fechaAnterior: string | null = anterior.rows.length > 0 ? anterior.rows.item(0).FechaConsumo : null;

  // d. Qué número de lata de este producto es (1 = la que lo desbloqueó), mismo desempate
  const [numero] = await db.executeSql(`
    SELECT COUNT(*) AS Numero
    FROM Consumos
    WHERE IdMonster = ? AND (FechaConsumo < ? OR (FechaConsumo = ? AND Id <= ?))
  `, [idMonster, fechaConsumo, fechaConsumo, id]);
  const numeroDelSabor: number = numero.rows.item(0).Numero;

  // e. Cafeína de esta lata que sigue en el cuerpo: estimación por vida media, solo en las últimas horas
  const horas = (Date.now() - new Date(fechaConsumo).getTime()) / (60 * 60 * 1000);
  const cafeinaRestanteMg = cafeinaMg !== null && horas >= 0 && horas < CAFEINA_HORAS_ESTIMACION
    ? cafeinaMg * Math.pow(0.5, horas / CAFEINA_VIDA_MEDIA_H)
    : null;

  return {
    id,
    idMonster,
    fechaConsumo,
    sabor,
    categoria,
    cafeinaMg,
    azucarG,
    latasDelDia,
    fechaAnterior,
    numeroDelSabor,
    cafeinaRestanteMg,
  };
}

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