/**
 * Estadísticas de consumo, globales o filtradas por un producto (idMonster).
 * Diseño: "Neon Green Consumption Statistics Dashboard" (Dashboard app monster tracker).
 * Vista final del flujo: no enlaza a ninguna otra vista de detalle.
 *
 * Datos: statsRepository.ts (consultas) → utils/estadisticas.ts (cálculos) → aquí solo se pinta.
 */

import { ComponentType, ReactNode, useEffect, useState } from 'react';
import { Image, ScrollView, Text, ToastAndroid, View } from 'react-native';
import { SvgProps } from 'react-native-svg';
import DetailHeader from '../components/DetailHeader';
import FilterChips from '../components/FilterChips';
import RangoFechasModal, { RangoFechas, textoRango } from '../components/RangoFechasModal';
import ProgressBar from '../components/ProgressBar';
import EvolucionDiariaChart from '../components/EvolucionDiariaChart';
import DonutChart from '../components/DonutChart';
import EnergyIcon from '../assets/icons/energy.svg';
import SugarIcon from '../assets/icons/sugar.svg';
import CanSodaIcon from '../assets/icons/can-soda.svg';
import ChartLineIcon from '../assets/icons/chart-line.svg';
import CoffeeIcon from '../assets/icons/coffee.svg';
import CalendarCheckIcon from '../assets/icons/calendar-check.svg';
import ChartPieIcon from '../assets/icons/chart-pie.svg';
import TrophyIcon from '../assets/icons/trophy.svg';
import FlameIcon from '../assets/icons/flame.svg';
import ArrowUpRightIcon from '../assets/icons/arrow-up-right.svg';
import ArrowDownRightIcon from '../assets/icons/arrow-down-right.svg';
import imagenesMonster from '../assets/imagenesMonster';
import sharedStyles from '../styles';
import colors from '../colors';
import { CAFEINA_MAX_MG_DIA, AZUCAR_MAX_G_DIA } from '../config/config';
import { getSerieDiaria, getDistribucionSabores, getDiasConConsumo, getPrimerConsumo, StatsDia } from '../database/statsRepository';
import { getCatalogoByIdLocal } from '../database/catalogRepository';
import type { CatalogoResponse } from '../services/catalogApi';
import {
    Rango, RANGOS, calcularPeriodo, periodoPersonalizado, claveDia, rellenarSerie, sumar, variacion, mediaYDesviacion,
    maximoDiario, diasSinConsumo, calcularRacha, agruparSabores, formatear, fechaCorta,
    Totales, SaborDistribucion, Periodo,
} from '../utils/estadisticas';

const styles = sharedStyles.stats;

type Props = {
    idMonster?: number,
};

type Datos = {
    numDias: number,
    serie: StatsDia[],              // un elemento por día del periodo (días sin consumo a 0)
    totales: Totales,
    anteriores: Totales | null,     // periodo anterior de la misma duración (null en "Todo")
    sabores: SaborDistribucion[],
    racha: number,
};

function StatsScreen({ idMonster }: Props) {
    const [rango, setRango] = useState<Rango>('21 días');
    const [datos, setDatos] = useState<Datos | null>(null);
    const [productoFiltro, setProductoFiltro] = useState<CatalogoResponse | null>(null);
    const [rangoFechas, setRangoFechas] = useState<RangoFechas | null>(null); // franja del calendario (tiene prioridad sobre los chips)
    const [calendarioVisible, setCalendarioVisible] = useState(false);

    useEffect(() => {
        if (idMonster === undefined) {
            setProductoFiltro(null);
            return;
        }
        getCatalogoByIdLocal(idMonster)
            .then(setProductoFiltro)
            .catch(() => setProductoFiltro(null));
    }, [idMonster]);

    useEffect(() => {
        let cancelado = false; // evita pintar datos de un rango anterior si se cambia rápido de filtro
        async function cargar() {
            try {
                let periodo: Periodo;
                if (rangoFechas) {
                    periodo = periodoPersonalizado(rangoFechas.desde, rangoFechas.hasta);
                } else {
                    const primerConsumo = rango === 'Todo' ? await getPrimerConsumo() : null;
                    periodo = calcularPeriodo(rango, primerConsumo);
                }
                const desde = periodo.inicioAnterior ?? periodo.inicio;

                const [filas, distribucion, dias] = await Promise.all([
                    getSerieDiaria(desde.toISOString(), periodo.fin.toISOString(), idMonster),
                    idMonster === undefined
                        ? getDistribucionSabores(periodo.inicio.toISOString(), periodo.fin.toISOString())
                        : Promise.resolve([]),
                    getDiasConConsumo(idMonster),
                ]);

                // La consulta trae también el periodo anterior: se separa por fecha
                const claveInicio = claveDia(periodo.inicio);
                const serie = rellenarSerie(filas.filter(f => f.dia >= claveInicio), periodo.inicio, periodo.numDias);
                const anteriores = periodo.inicioAnterior ? sumar(filas.filter(f => f.dia < claveInicio)) : null;

                if (!cancelado) {
                    setDatos({
                        numDias: periodo.numDias,
                        serie,
                        totales: sumar(serie),
                        anteriores,
                        sabores: agruparSabores(distribucion),
                        racha: calcularRacha(dias),
                    });
                }
            } catch {
                ToastAndroid.show('Error al cargar las estadísticas', ToastAndroid.LONG);
            }
        }
        cargar();
        return () => { cancelado = true; };
    }, [rango, rangoFechas, idMonster]);

    function elegirRango(opcion: string) {
        setRangoFechas(null);
        setRango(opcion as Rango);
    }

    let textoComparacion: string | null;
    if (rangoFechas) {
        textoComparacion = datos ? `vs. ${datos.numDias} ${datos.numDias === 1 ? 'día anterior' : 'días anteriores'}` : null;
    } else {
        textoComparacion = rango === 'Todo' ? null : `vs. ${rango} anteriores`;
    }

    return (
        <View style={styles.container}>
            <DetailHeader title="Estadísticas de consumo" />
            {productoFiltro && <ProductoFiltrado producto={productoFiltro} />}
            <FilterChips
                options={RANGOS}
                selected={rangoFechas ? '' : rango}
                onSelect={elegirRango}
                horizontalPadding={16}
                onPressCalendario={() => setCalendarioVisible(true)}
                calendarioActivo={rangoFechas !== null}
                textoCalendario={rangoFechas ? textoRango(rangoFechas) : undefined}
            />
            <RangoFechasModal
                visible={calendarioVisible}
                rango={rangoFechas}
                onClose={() => setCalendarioVisible(false)}
                onAplicar={r => { setRangoFechas(r); setCalendarioVisible(false); }}
                onQuitar={() => { setRangoFechas(null); setCalendarioVisible(false); }}
            />

            {datos && (
                <ScrollView contentContainerStyle={styles.contenido}>
                    {/* Totales del periodo */}
                    <View style={styles.fila}>
                        <TarjetaTotal
                            Icon={EnergyIcon}
                            color={colors.primary}
                            titulo="Cafeína total"
                            valor={formatear(datos.totales.cafeinaMg)}
                            unidad="mg"
                            detalle={`≈ ${formatear(datos.totales.cafeinaMg / CAFEINA_MAX_MG_DIA, 1)}× límite diario`}
                            cambio={variacion(datos.totales.cafeinaMg, datos.anteriores?.cafeinaMg ?? null)}
                            comparacion={textoComparacion}
                        />
                        <TarjetaTotal
                            Icon={SugarIcon}
                            color={colors.secondary}
                            titulo="Azúcar total"
                            valor={formatear(datos.totales.azucarG)}
                            unidad="g"
                            detalle={`≈ ${formatear(datos.totales.azucarG / AZUCAR_MAX_G_DIA, 1)}× límite diario`}
                            cambio={variacion(datos.totales.azucarG, datos.anteriores?.azucarG ?? null)}
                            comparacion={textoComparacion}
                        />
                        <TarjetaTotal
                            Icon={CanSodaIcon}
                            color={colors.text}
                            titulo="Latas consumidas"
                            valor={formatear(datos.totales.latas)}
                            detalle={`(de ${datos.numDias} días)`}
                            cambio={variacion(datos.totales.latas, datos.anteriores?.latas ?? null)}
                            comparacion={textoComparacion}
                        />
                    </View>

                    {/* Evolución diaria */}
                    <View style={styles.tarjeta}>
                        <View style={styles.tarjetaCabecera}>
                            <ChartLineIcon color={colors.primary} width={20} height={20} />
                            <Text style={styles.tarjetaTitulo}>Evolución diaria</Text>
                            <View style={styles.leyenda}>
                                <View style={[styles.leyendaPunto, { backgroundColor: colors.primary }]} />
                                <Text style={styles.leyendaTexto}>Cafeína (mg)</Text>
                                <View style={[styles.leyendaPunto, { backgroundColor: colors.secondary }]} />
                                <Text style={styles.leyendaTexto}>Azúcar (g)</Text>
                            </View>
                        </View>
                        <EvolucionDiariaChart serie={datos.serie} />
                    </View>

                    {/* Medias, máximo y días sin consumo */}
                    <MetricasDiarias serie={datos.serie} />

                    {/* Distribución por sabores (no tiene sentido filtrando por un producto) */}
                    {idMonster === undefined && (
                        <View style={styles.tarjeta}>
                            <View style={styles.tarjetaCabecera}>
                                <ChartPieIcon color={colors.primary} width={20} height={20} />
                                <Text style={styles.tarjetaTitulo}>Distribución por sabores</Text>
                            </View>
                            {datos.sabores.length === 0 ? (
                                <Text style={styles.vacio}>Sin consumos en este periodo</Text>
                            ) : (
                                <View style={styles.distribucion}>
                                    <DonutChart valores={datos.sabores.map(s => s.porcentaje)} colores={colors.distribucion} />
                                    <View style={styles.saboresLista}>
                                        {datos.sabores.map((s, i) => (
                                            <FilaSabor key={s.sabor} sabor={s} color={colors.distribucion[i % colors.distribucion.length]} />
                                        ))}
                                    </View>
                                </View>
                            )}
                        </View>
                    )}

                    {/* Racha actual */}
                    <View style={[styles.tarjeta, styles.racha]}>
                        <TrophyIcon color={colors.primary} width={26} height={26} />
                        <View style={styles.rachaTextos}>
                            <Text style={styles.rachaTitulo}>Racha actual</Text>
                            <Text style={styles.rachaSubtitulo}>Días consecutivos consumiendo Monster</Text>
                        </View>
                        <FlameIcon color={colors.warning} width={20} height={20} />
                        <Text style={styles.rachaValor}>{datos.racha} {datos.racha === 1 ? 'día' : 'días'}</Text>
                    </View>
                </ScrollView>
            )}
        </View>
    );
}

type IconComponent = ComponentType<SvgProps>;

/** Tarjeta que indica qué Monster se está filtrando (imagen, categoría y sabor). */
function ProductoFiltrado({ producto }: { producto: CatalogoResponse }) {
    const imagen = producto.sabor ? imagenesMonster[producto.sabor] : undefined;
    return (
        <View style={[styles.tarjeta, styles.productoFiltro]}>
            <View style={styles.productoFiltroMiniatura}>
                {imagen && <Image source={imagen} style={styles.productoFiltroImagen} resizeMode="contain" />}
            </View>
            <View style={styles.productoFiltroTextos}>
                <Text style={styles.productoFiltroEtiqueta}>Filtrando por</Text>
                <Text style={styles.productoFiltroNombre} numberOfLines={2}>{producto.sabor ?? producto.nombre}</Text>
                {producto.categoria && <Text style={styles.productoFiltroCategoria} numberOfLines={1}>{producto.categoria}</Text>}
            </View>
        </View>
    );
}

type TarjetaTotalProps = {
    Icon: IconComponent,
    color: string,
    titulo: string,
    valor: string,
    unidad?: string,
    detalle: string,
    cambio: number | null,
    comparacion: string | null,
};

/** Tarjeta de total del periodo con su variación respecto al periodo anterior. */
function TarjetaTotal({ Icon, color, titulo, valor, unidad, detalle, cambio, comparacion }: TarjetaTotalProps) {
    const sube = cambio !== null && cambio >= 0;
    const Flecha = sube ? ArrowUpRightIcon : ArrowDownRightIcon;
    return (
        <View style={[styles.tarjeta, styles.tarjetaTotal]}>
            <View style={styles.tarjetaTotalCabecera}>
                <Icon color={color} width={18} height={18} />
                <Text style={styles.tarjetaTotalTitulo} numberOfLines={2}>{titulo}</Text>
            </View>
            <Text style={styles.totalValor} numberOfLines={1} adjustsFontSizeToFit>
                {valor}{unidad && <Text style={[styles.totalUnidad, { color }]}> {unidad}</Text>}
            </Text>
            <Text style={styles.totalDetalle} numberOfLines={2}>{detalle}</Text>
            {cambio !== null && comparacion && (
                <>
                    <View style={styles.cambioFila}>
                        <Flecha color={colors.primary} width={16} height={16} />
                        <Text style={styles.cambioTexto}>{sube ? '+' : ''}{formatear(cambio)}%</Text>
                    </View>
                    <Text style={styles.cambioComparacion} numberOfLines={2}>{comparacion}</Text>
                </>
            )}
        </View>
    );
}

/** 4 tarjetas en filas apiladas: medias diarias, máximo diario y días sin consumo. */
function MetricasDiarias({ serie }: { serie: StatsDia[] }) {
    const cafeina = mediaYDesviacion(serie.map(d => d.cafeinaMg));
    const azucar = mediaYDesviacion(serie.map(d => d.azucarG));
    const maximo = maximoDiario(serie);
    const sinConsumo = diasSinConsumo(serie);
    const pctSinConsumo = serie.length > 0 ? (sinConsumo / serie.length) * 100 : 0;

    return (
        <View style={styles.metricas}>
            <TarjetaMetrica Icon={CoffeeIcon} color={colors.primary} titulo="Media diaria (cafeína)"
                valor={`${formatear(cafeina.media)} mg`} detalle={`(± ${formatear(cafeina.desviacion)} mg)`} />
            <TarjetaMetrica Icon={SugarIcon} color={colors.secondary} titulo="Media diaria (azúcar)"
                valor={`${formatear(azucar.media)} g`} detalle={`(± ${formatear(azucar.desviacion)} g)`} />
            <TarjetaMetrica Icon={CanSodaIcon} color={colors.text} titulo="Máximo diario"
                valor={maximo ? `${formatear(maximo.cafeinaMg)} mg` : '—'} detalle={maximo ? `(${fechaCorta(maximo.dia)})` : ''} />
            <TarjetaMetrica Icon={CalendarCheckIcon} color={colors.primary} titulo="Días sin consumo"
                valor={formatear(sinConsumo)} detalle={`(${formatear(pctSinConsumo, 1)}%)`} />
        </View>
    );
}

type TarjetaMetricaProps = {
    Icon: IconComponent,
    color: string,
    titulo: string,
    valor: string,
    detalle: ReactNode,
};

function TarjetaMetrica({ Icon, color, titulo, valor, detalle }: TarjetaMetricaProps) {
    return (
        <View style={[styles.tarjeta, styles.tarjetaMetrica]}>
            <Icon color={color} width={20} height={20} />
            <Text style={styles.metricaTitulo} numberOfLines={1}>{titulo}</Text>
            <View style={styles.metricaValores}>
                <Text style={styles.metricaValor} numberOfLines={1}>{valor}</Text>
                {detalle !== '' && <Text style={styles.metricaDetalle} numberOfLines={1}>{detalle}</Text>}
            </View>
        </View>
    );
}

function FilaSabor({ sabor, color }: { sabor: SaborDistribucion, color: string }) {
    const imagen = sabor.esOtros ? undefined : imagenesMonster[sabor.sabor];
    return (
        <View style={styles.saborFila}>
            {imagen
                ? <Image source={imagen} style={styles.saborImagen} resizeMode="contain" />
                : <View style={[styles.saborImagen, styles.saborSinImagen, { backgroundColor: color }]} />}
            <View style={styles.saborTextos}>
                <Text style={styles.saborNombre} numberOfLines={1}>{sabor.sabor}</Text>
                <Text style={styles.saborConsumos}>{sabor.latas} {sabor.latas === 1 ? 'consumo' : 'consumos'}</Text>
            </View>
            <Text style={styles.saborPorcentaje}>{formatear(sabor.porcentaje)}%</Text>
            <View style={styles.saborBarra}>
                <ProgressBar value={sabor.porcentaje} max={100} color={color} />
            </View>
        </View>
    );
}

export default StatsScreen;
