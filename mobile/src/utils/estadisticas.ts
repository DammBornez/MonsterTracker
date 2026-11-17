/**
 * Cálculos de la pantalla de Estadísticas a partir de lo que devuelve statsRepository.ts.
 * Funciones puras (sin BD ni React), para que la pantalla solo tenga que pintar.
 */

import dayjs, { Dayjs } from 'dayjs';
import 'dayjs/locale/es';
import type { StatsDia, StatsSabor } from '../database/statsRepository';

export type Rango = '7 días' | '21 días' | '30 días' | 'Todo';
export const RANGOS: Rango[] = ['7 días', '21 días', '30 días', 'Todo'];

const DIAS_POR_RANGO: Record<Exclude<Rango, 'Todo'>, number> = {
    '7 días': 7,
    '21 días': 21,
    '30 días': 30,
};

export type Periodo = {
    inicio: Dayjs,                  // medianoche local del primer día
    fin: Dayjs,                     // medianoche local del día siguiente al último (exclusivo)
    numDias: number,
    inicioAnterior: Dayjs | null,   // inicio del periodo anterior de la misma duración (null en "Todo")
};

/** Fechas del rango elegido. Los rangos de N días acaban hoy (incluido).
 *  "Todo" empieza el día del primer consumo y no tiene periodo anterior. */
export function calcularPeriodo(rango: Rango, primerConsumo: string | null): Periodo {
    const hoy = dayjs().startOf('day');
    const fin = hoy.add(1, 'day');
    if (rango === 'Todo') {
        const inicio = primerConsumo ? dayjs(primerConsumo).startOf('day') : hoy;
        return { inicio, fin, numDias: fin.diff(inicio, 'day'), inicioAnterior: null };
    }
    const numDias = DIAS_POR_RANGO[rango];
    const inicio = hoy.subtract(numDias - 1, 'day');
    return { inicio, fin, numDias, inicioAnterior: inicio.subtract(numDias, 'day') };
}

/** Periodo de una franja elegida en el calendario (ambos días incluidos). Se compara con
 *  los mismos días justo antes, igual que los rangos de N días. */
export function periodoPersonalizado(desde: Date, hasta: Date): Periodo {
    const inicio = dayjs(desde).startOf('day');
    const fin = dayjs(hasta).startOf('day').add(1, 'day');
    const numDias = fin.diff(inicio, 'day');
    return { inicio, fin, numDias, inicioAnterior: inicio.subtract(numDias, 'day') };
}

/** Clave de día YYYY-MM-DD en hora local (mismo formato que DATE(..., 'localtime') en SQLite). */
export function claveDia(d: Dayjs): string {
    return d.format('YYYY-MM-DD');
}

/** Serie con un elemento por cada día del periodo; los días sin consumo van a 0. */
export function rellenarSerie(serie: StatsDia[], inicio: Dayjs, numDias: number): StatsDia[] {
    const porDia = new Map(serie.map(d => [d.dia, d]));
    return Array.from({ length: numDias }, (_, i) => {
        const dia = claveDia(inicio.add(i, 'day'));
        return porDia.get(dia) ?? { dia, latas: 0, cafeinaMg: 0, azucarG: 0 };
    });
}

export type Totales = { latas: number, cafeinaMg: number, azucarG: number };

export function sumar(serie: StatsDia[]): Totales {
    return serie.reduce(
        (t, d) => ({ latas: t.latas + d.latas, cafeinaMg: t.cafeinaMg + d.cafeinaMg, azucarG: t.azucarG + d.azucarG }),
        { latas: 0, cafeinaMg: 0, azucarG: 0 },
    );
}

/** % de cambio respecto al periodo anterior; null si no hay con qué comparar. */
export function variacion(actual: number, anterior: number | null): number | null {
    if (anterior === null || anterior === 0) {
        return null;
    }
    return ((actual - anterior) / anterior) * 100;
}

/** Media y desviación típica de una serie diaria (incluye los días a 0). */
export function mediaYDesviacion(valores: number[]): { media: number, desviacion: number } {
    if (valores.length === 0) {
        return { media: 0, desviacion: 0 };
    }
    const media = valores.reduce((a, b) => a + b, 0) / valores.length;
    const varianza = valores.reduce((a, v) => a + (v - media) ** 2, 0) / valores.length;
    return { media, desviacion: Math.sqrt(varianza) };
}

/** Día con más cafeína del periodo, o null si no hubo ningún consumo. */
export function maximoDiario(serie: StatsDia[]): StatsDia | null {
    const max = serie.reduce<StatsDia | null>((m, d) => (m === null || d.cafeinaMg > m.cafeinaMg ? d : m), null);
    return max && max.latas > 0 ? max : null;
}

export function diasSinConsumo(serie: StatsDia[]): number {
    return serie.filter(d => d.latas === 0).length;
}

/** Días seguidos con consumo hasta hoy. Si hoy aún no hay ninguno, cuenta desde ayer
 *  (la racha sigue viva hasta que acaba el día). `dias` en YYYY-MM-DD. */
export function calcularRacha(dias: string[]): number {
    const conConsumo = new Set(dias);
    let cursor = dayjs().startOf('day');
    if (!conConsumo.has(claveDia(cursor))) {
        cursor = cursor.subtract(1, 'day');
    }
    let racha = 0;
    while (conConsumo.has(claveDia(cursor))) {
        racha++;
        cursor = cursor.subtract(1, 'day');
    }
    return racha;
}

export type SaborDistribucion = StatsSabor & { porcentaje: number, esOtros: boolean };

/** Los `top` sabores más consumidos y el resto agrupado en "Otros", con su % sobre el total. */
export function agruparSabores(distribucion: StatsSabor[], top: number = 4): SaborDistribucion[] {
    const total = distribucion.reduce((a, s) => a + s.latas, 0);
    if (total === 0) {
        return [];
    }
    const principales = distribucion.slice(0, top).map(s => ({ ...s, porcentaje: (s.latas / total) * 100, esOtros: false }));
    const resto = distribucion.slice(top).reduce((a, s) => a + s.latas, 0);
    return resto > 0
        ? [...principales, { sabor: 'Otros', latas: resto, porcentaje: (resto / total) * 100, esOtros: true }]
        : principales;
}

/** Número con formato español (coma decimal, punto de miles). */
export function formatear(n: number, decimales: number = 0): string {
    return n.toLocaleString('es-ES', { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
}

/** "24 abr" — fecha corta sin el punto de la abreviatura. */
export function fechaCorta(dia: string): string {
    return dayjs(dia).locale('es').format('D MMM').replace('.', '');
}
