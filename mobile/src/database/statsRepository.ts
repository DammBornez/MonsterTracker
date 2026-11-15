/**
 * Consultas para la pantalla de Estadísticas (StatsScreen).
 *
 * Todas reciben las fechas como ISO de medianoche local (`new Date(a, m, d).toISOString()`),
 * el mismo formato con el que se guarda Consumos.FechaConsumo, para que la comparación de
 * texto >= / < funcione. `fin` es siempre exclusivo (medianoche del día siguiente al último).
 *
 * Los días se agrupan con DATE(..., 'localtime'): FechaConsumo está en UTC y sin 'localtime'
 * una lata de las 00:30 en España contaría para el día anterior.
 */

import {getDatabase} from './db';

/** Condición SQL opcional por producto. OJO: no usar `(? IS NULL OR IdMonster = ?)` pasando
 *  null — react-native-sqlite-storage manda el null de JS como texto "null", la condición
 *  nunca se cumple y la consulta devuelve 0 filas (verificado con la BD real del móvil). */
function filtroProducto(columna: string, idMonster?: number): {sql: string; params: number[]} {
  return idMonster === undefined
    ? {sql: '', params: []}
    : {sql: ` AND ${columna} = ?`, params: [idMonster]};
}

export type StatsDia = {
  dia: string;        // YYYY-MM-DD (hora local)
  latas: number;
  cafeinaMg: number;
  azucarG: number;
};

export type StatsSabor = {
  sabor: string;
  latas: number;
};

/** Totales por día (solo días con consumo; los huecos se rellenan con 0 en la pantalla).
 *  Pide desde `inicio` hasta `fin` — para comparar con el periodo anterior, pasar como
 *  `inicio` el comienzo de ese periodo anterior y separar las filas después.
 *  `idMonster` opcional: filtra por un producto. */
export async function getSerieDiaria(inicio: string, fin: string, idMonster?: number): Promise<StatsDia[]> {
  const db = await getDatabase();
  const filtro = filtroProducto('c.IdMonster', idMonster);
  const [result] = await db.executeSql(`
    SELECT DATE(c.FechaConsumo, 'localtime')         AS Dia,
           SUM(c.Cantidad)                           AS Latas,
           SUM(COALESCE(n.Cafeina, 0) * c.Cantidad)  AS CafeinaMg,
           SUM(COALESCE(n.Azucar, 0)  * c.Cantidad)  AS AzucarG
    FROM Consumos c
    LEFT JOIN Nutricion n ON n.IdMonster = c.IdMonster
    WHERE c.FechaConsumo >= ? AND c.FechaConsumo < ?${filtro.sql}
    GROUP BY Dia
    ORDER BY Dia ASC
  `, [inicio, fin, ...filtro.params]);

  const serie: StatsDia[] = [];
  for (let i = 0; i < result.rows.length; i++) {
    const row = result.rows.item(i);
    serie.push({
      dia: row.Dia,
      latas: row.Latas,
      cafeinaMg: row.CafeinaMg,
      azucarG: row.AzucarG,
    });
  }
  return serie;
}

/** Latas por sabor en el rango, de más a menos. Sin filtro por producto: con uno solo
 *  el reparto sería siempre 100 % (la pantalla oculta ese bloque cuando viene filtrada). */
export async function getDistribucionSabores(inicio: string, fin: string): Promise<StatsSabor[]> {
  const db = await getDatabase();
  const [result] = await db.executeSql(`
    SELECT COALESCE(cat.Sabor, cat.Nombre)  AS Sabor,
           SUM(c.Cantidad)                  AS Latas
    FROM Consumos c
    JOIN Catalogo cat ON cat.Id = c.IdMonster
    WHERE c.FechaConsumo >= ? AND c.FechaConsumo < ?
    GROUP BY Sabor
    ORDER BY Latas DESC
  `, [inicio, fin]);

  const distribucion: StatsSabor[] = [];
  for (let i = 0; i < result.rows.length; i++) {
    const row = result.rows.item(i);
    distribucion.push({
      sabor: row.Sabor,
      latas: row.Latas,
    });
  }
  return distribucion;
}

/** Días distintos con algún consumo en todo el historial (más reciente primero),
 *  para calcular la racha actual. `idMonster` opcional: racha de un producto. */
export async function getDiasConConsumo(idMonster?: number): Promise<string[]> {
  const db = await getDatabase();
  const filtro = filtroProducto('IdMonster', idMonster);
  const [result] = await db.executeSql(`
    SELECT DISTINCT DATE(FechaConsumo, 'localtime') AS Dia
    FROM Consumos
    WHERE 1 = 1${filtro.sql}
    ORDER BY Dia DESC
  `, filtro.params);

  const dias: string[] = [];
  for (let i = 0; i < result.rows.length; i++) {
    dias.push(result.rows.item(i).Dia);
  }
  return dias;
}

/** Fecha (ISO) del primer consumo registrado, o null si no hay ninguno.
 *  Inicio del rango para el filtro "Todo". */
export async function getPrimerConsumo(): Promise<string | null> {
  const db = await getDatabase();
  const [result] = await db.executeSql('SELECT MIN(FechaConsumo) AS Primera FROM Consumos');
  return result.rows.length > 0 ? result.rows.item(0).Primera ?? null : null;
}
