/**
 * Detalle de una entrada del historial. Se abre al pulsar una fila de Historial o de
 * los últimos consumos de Inicio.
 *
 * Solo muestra lo que es propio de ESE consumo (el contexto del momento): lo del producto
 * ya está en la Ficha (enlace "Ver ficha") y lo agregado en Estadísticas.
 *   - Contexto del día: qué lata del día fue y cuánto llevabas de cafeína/azúcar.
 *   - Ritmo: tiempo desde la lata anterior y cafeína estimada que queda (opcional).
 *   - Número de lata de ese sabor ("desbloqueado" si es la primera).
 *   - Resto de latas de ese día (solo informativo, sin navegación).
 *   - Acciones: editar y eliminar la entrada.
 */

import { ComponentType, useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, Text, ToastAndroid, View } from 'react-native';
import type { SvgProps } from 'react-native-svg';
import dayjs from 'dayjs';
import 'dayjs/locale/es';
import DetailHeader from '../components/DetailHeader';
import EditarConsumoModal from '../components/EditarConsumoModal';
import { useStackNavigation } from '../navigation/StackNavigation';
import { deleteConsumoLocal, getDetalleConsumo } from '../database/consumoRepository';
import type { DetalleConsumo } from '../database/consumoRepository';
import imagenesMonster from '../assets/imagenesMonster';
import { CAFEINA_MAX_MG_DIA, AZUCAR_MAX_G_DIA } from '../config/config';
import sharedStyles from '../styles';
import colors from '../colors';
import EnergyIcon from '../assets/icons/energy.svg';
import SugarIcon from '../assets/icons/sugar.svg';
import CalendarCheckIcon from '../assets/icons/calendar-check.svg';
import ClockIcon from '../assets/icons/clock.svg';
import CoffeeIcon from '../assets/icons/coffee.svg';
import CupSodaIcon from '../assets/icons/cup-soda.svg';
import UnlockIcon from '../assets/icons/unlock.svg';
import TrophyIcon from '../assets/icons/trophy.svg';
import ChevronRightIcon from '../assets/icons/chevron-right.svg';
import PencilIcon from '../assets/icons/pencil.svg';
import TrashIcon from '../assets/icons/trash.svg';

const styles = sharedStyles.consumoDetail;

/** Tiempo que el botón Eliminar espera la segunda pulsación antes de volver a su estado normal. */
const MS_CONFIRMAR_BORRADO = 3000;

type Props = {
    idConsumo: number,
};

function ConsumoDetailScreen({ idConsumo }: Props) {
    const { push, goBack, notificarCambioDatos } = useStackNavigation();
    const [detalle, setDetalle] = useState<DetalleConsumo | null>(null);
    const [editando, setEditando] = useState(false);
    const [confirmandoBorrado, setConfirmandoBorrado] = useState(false);
    const [borrando, setBorrando] = useState(false);

    async function cargarDetalle() {
        try {
            const datos = await getDetalleConsumo(idConsumo);
            if (!datos) {
                // La entrada ya no existe (borrada mientras tanto): no hay nada que enseñar
                goBack();
                return;
            }
            setDetalle(datos);
        } catch {
            ToastAndroid.show('Error al cargar el consumo', ToastAndroid.LONG);
        }
    }

    // Depende de idConsumo: la ruta se reutiliza con otro id (ver pushRoute)
    useEffect(() => {
        cargarDetalle();
    }, [idConsumo]);

    // El botón Eliminar pide una segunda pulsación; si no llega, vuelve a su estado normal
    useEffect(() => {
        if (!confirmandoBorrado) return;
        const timer = setTimeout(() => setConfirmandoBorrado(false), MS_CONFIRMAR_BORRADO);
        return () => clearTimeout(timer);
    }, [confirmandoBorrado]);

    async function handleEliminar() {
        if (!detalle || borrando) return;
        if (!confirmandoBorrado) {
            setConfirmandoBorrado(true);
            return;
        }
        setConfirmandoBorrado(false);
        setBorrando(true);
        try {
            await deleteConsumoLocal(detalle.id);
            notificarCambioDatos();   // Historial/Inicio recargan su lista
            ToastAndroid.show('Entrada eliminada', ToastAndroid.SHORT);
            goBack();
        } catch {
            ToastAndroid.show('Error al eliminar la entrada', ToastAndroid.LONG);
            setBorrando(false);
        }
    }

    function handleGuardado() {
        setEditando(false);
        cargarDetalle();          // la fecha o el producto pueden haber cambiado
        notificarCambioDatos();   // y también lo que se ve en Historial/Inicio
    }

    if (!detalle) {
        return (
            <View style={styles.container}>
                <DetailHeader title="Detalle de consumo" />
            </View>
        );
    }

    const imagen = imagenesMonster[detalle.sabor] ?? null;
    const fecha = dayjs(detalle.fechaConsumo).locale('es');

    // Contexto del día: posición de esta lata y lo que ya llevabas antes de ella
    const indice = Math.max(0, detalle.latasDelDia.findIndex(l => l.id === detalle.id));
    const anteriores = detalle.latasDelDia.slice(0, indice);
    const cafeinaAntes = sumar(anteriores, l => l.cafeinaMg);
    const azucarAntes = sumar(anteriores, l => l.azucarG);
    const cafeinaDia = sumar(detalle.latasDelDia, l => l.cafeinaMg);
    const azucarDia = sumar(detalle.latasDelDia, l => l.azucarG);
    const totalLatas = detalle.latasDelDia.length;
    const hayLatasDespues = indice < totalLatas - 1;

    const esPrimeraDelSabor = detalle.numeroDelSabor === 1;

    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <DetailHeader title="Detalle de consumo" />

                {/* Cabecera: lata + sabor + cuándo */}
                <View style={styles.hero}>
                    {imagen && <Image source={imagen} style={styles.heroImagen} resizeMode="contain" />}
                    <View style={styles.heroTexts}>
                        {detalle.categoria && (
                            <View style={styles.categoriaPill}>
                                <Text style={styles.categoriaPillText}>{detalle.categoria}</Text>
                            </View>
                        )}
                        <Text style={styles.heroSabor}>{detalle.sabor}</Text>
                        <View style={styles.heroFechaRow}>
                            <CalendarCheckIcon color={colors.textMuted} width={15} height={15} />
                            <Text style={styles.heroFecha}>{textoDia(fecha)} · {fecha.format('HH:mm')}</Text>
                        </View>
                        <View style={styles.heroStats}>
                            <MiniStat Icon={EnergyIcon} color={colors.primary}
                                valor={formatear(detalle.cafeinaMg)} unidad="mg" />
                            <MiniStat Icon={SugarIcon} color={colors.secondary}
                                valor={formatear(detalle.azucarG)} unidad="g" />
                        </View>
                        <Pressable
                            style={styles.fichaButton}
                            onPress={() => push({ name: 'fichaProducto', idMonster: detalle.idMonster })}
                            accessibilityRole="button">
                            <Text style={styles.fichaButtonText}>Ver ficha</Text>
                            <ChevronRightIcon color={colors.textMuted} width={16} height={16} />
                        </Pressable>
                    </View>
                </View>

                {/* Número de lata de este sabor */}
                <View style={[styles.card, styles.saborCard, esPrimeraDelSabor && styles.saborCardDestacada]}>
                    <View style={[styles.saborIcon, esPrimeraDelSabor && styles.saborIconDestacado]}>
                        {esPrimeraDelSabor
                            ? <UnlockIcon color={colors.background} width={20} height={20} />
                            : <TrophyIcon color={colors.primary} width={20} height={20} />}
                    </View>
                    <View style={styles.saborTexts}>
                        <Text style={styles.saborTitulo}>
                            {esPrimeraDelSabor
                                ? 'Desbloqueaste este sabor con esta lata'
                                : `Tu ${detalle.numeroDelSabor}ª lata de ${detalle.sabor}`}
                        </Text>
                        <Text style={styles.saborSubtitulo}>
                            {esPrimeraDelSabor ? 'Tu primera vez con este sabor' : 'Contando todo tu historial'}
                        </Text>
                    </View>
                </View>

                {/* Contexto del día */}
                <View style={styles.card}>
                    <View style={styles.cardHeader}>
                        <CupSodaIcon color={colors.primary} width={22} height={22} />
                        <Text style={styles.cardTitle}>{tituloDia(fecha)}</Text>
                        <Text style={styles.cardHeaderNote}>
                            {totalLatas <= 1 ? 'Única lata del día' : `${indice + 1}ª lata de ${totalLatas}`}
                        </Text>
                    </View>
                    <View style={styles.cardHeaderDivider} />

                    <BarraAportacion
                        Icon={EnergyIcon}
                        color={colors.primary}
                        label="Cafeína"
                        antes={cafeinaAntes}
                        aporte={detalle.cafeinaMg ?? 0}
                        max={CAFEINA_MAX_MG_DIA}
                        unidad="mg"
                    />
                    <BarraAportacion
                        Icon={SugarIcon}
                        color={colors.secondary}
                        label="Azúcar"
                        antes={azucarAntes}
                        aporte={detalle.azucarG ?? 0}
                        max={AZUCAR_MAX_G_DIA}
                        unidad="g"
                    />

                    {hayLatasDespues && (
                        <Text style={styles.totalDia}>
                            Al acabar el día: {formatear(cafeinaDia)} mg de cafeína · {formatear(azucarDia)} g de azúcar
                        </Text>
                    )}
                </View>

                {/* Ritmo: tiempo desde la anterior + cafeína que queda */}
                <View style={styles.card}>
                    <View style={styles.cardHeader}>
                        <ClockIcon color={colors.primary} width={22} height={22} />
                        <Text style={styles.cardTitle}>Ritmo</Text>
                    </View>
                    <View style={styles.cardHeaderDivider} />
                    <View style={styles.ritmoRow}>
                        <Text style={styles.ritmoValor}>{textoDesdeAnterior(detalle.fechaConsumo, detalle.fechaAnterior)}</Text>
                    </View>
                    {detalle.cafeinaRestanteMg !== null && (
                        <View style={[styles.ritmoRow, styles.ritmoRowSeparada]}>
                            <CoffeeIcon color={colors.primary} width={18} height={18} />
                            <View style={styles.ritmoTexts}>
                                <Text style={styles.ritmoValor}>
                                    ≈ {formatear(detalle.cafeinaRestanteMg)} mg de esta lata siguen en tu cuerpo
                                </Text>
                                <Text style={styles.ritmoNota}>Estimación con una vida media de ~5 h; varía con cada persona</Text>
                            </View>
                        </View>
                    )}
                </View>

                {/* Resto de latas del día (informativo, sin navegación) */}
                {totalLatas > 1 && (
                    <View style={styles.card}>
                        <View style={styles.cardHeader}>
                            <CalendarCheckIcon color={colors.primary} width={22} height={22} />
                            <Text style={styles.cardTitle}>Latas de ese día</Text>
                        </View>
                        <View style={styles.cardHeaderDivider} />
                        {detalle.latasDelDia.map(lata => {
                            const esEsta = lata.id === detalle.id;
                            const imagenLata = imagenesMonster[lata.sabor] ?? null;
                            return (
                                <View key={lata.id} style={[styles.lataRow, esEsta && styles.lataRowActual]}>
                                    <Text style={styles.lataHora}>{dayjs(lata.fechaConsumo).format('HH:mm')}</Text>
                                    {imagenLata
                                        ? <Image source={imagenLata} style={styles.lataImagen} resizeMode="contain" />
                                        : <View style={styles.lataImagen} />}
                                    <Text style={styles.lataSabor} numberOfLines={1}>{lata.sabor}</Text>
                                    {esEsta && (
                                        <View style={styles.lataPill}>
                                            <Text style={styles.lataPillText}>Esta</Text>
                                        </View>
                                    )}
                                    <Text style={styles.lataCafeina}>{formatear(lata.cafeinaMg)} mg</Text>
                                </View>
                            );
                        })}
                    </View>
                )}
            </ScrollView>

            {/* Acciones */}
            <View style={styles.footer}>
                <Pressable style={styles.editButton} onPress={() => setEditando(true)} accessibilityRole="button">
                    <PencilIcon color={colors.text} width={18} height={18} />
                    <Text style={styles.editButtonText}>Editar</Text>
                </Pressable>
                <Pressable
                    style={[styles.deleteButton, confirmandoBorrado && styles.deleteButtonConfirmando]}
                    onPress={handleEliminar}
                    disabled={borrando}
                    accessibilityRole="button">
                    <TrashIcon color={confirmandoBorrado ? colors.text : colors.danger} width={18} height={18} />
                    <Text style={[styles.deleteButtonText, confirmandoBorrado && styles.deleteButtonTextConfirmando]}>
                        {confirmandoBorrado ? 'Pulsa otra vez' : 'Eliminar'}
                    </Text>
                </Pressable>
            </View>

            <EditarConsumoModal
                consumo={editando
                    ? { id: detalle.id, idMonster: detalle.idMonster, fechaConsumo: detalle.fechaConsumo }
                    : null}
                onClose={() => setEditando(false)}
                onGuardado={handleGuardado}
            />
        </View>
    );
}

// ---------- Formato ----------

function sumar<T>(items: T[], valor: (item: T) => number): number {
    return items.reduce((total, item) => total + valor(item), 0);
}

/** Número con coma decimal y como mucho 1 decimal; null → "—". */
function formatear(valor: number | null): string {
    if (valor === null) {
        return '—';
    }
    return String(Math.round(valor * 10) / 10).replace('.', ',');
}

function capitalizar(texto: string): string {
    return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** "Hoy", "Ayer" o "Martes, 18 de noviembre" (con el año si no es el actual). */
function textoDia(fecha: dayjs.Dayjs): string {
    const hoy = dayjs();
    if (fecha.isSame(hoy, 'day')) return 'Hoy';
    if (fecha.isSame(hoy.subtract(1, 'day'), 'day')) return 'Ayer';
    return capitalizar(fecha.format(fecha.isSame(hoy, 'year') ? 'dddd, D [de] MMMM' : 'D [de] MMMM [de] YYYY'));
}

/** Título de la tarjeta del día: "Hoy", "Ayer" o "Ese día". */
function tituloDia(fecha: dayjs.Dayjs): string {
    const texto = textoDia(fecha);
    return texto === 'Hoy' || texto === 'Ayer' ? texto : 'Ese día';
}

function textoDesdeAnterior(fechaConsumo: string, fechaAnterior: string | null): string {
    if (!fechaAnterior) {
        return 'Tu primera lata registrada';
    }
    const minutos = dayjs(fechaConsumo).diff(dayjs(fechaAnterior), 'minute');
    if (minutos < 60) {
        return `${minutos} min después de la anterior`;
    }
    if (minutos < 24 * 60) {
        const horas = Math.floor(minutos / 60);
        const resto = minutos % 60;
        return `${horas} h${resto > 0 ? ` ${resto} min` : ''} después de la anterior`;
    }
    const dias = Math.floor(minutos / (24 * 60));
    return `Tras ${dias} ${dias === 1 ? 'día' : 'días'} sin ninguna`;
}

// ---------- Subcomponentes ----------

type IconComponent = ComponentType<SvgProps>;

function MiniStat({ Icon, color, valor, unidad }: { Icon: IconComponent, color: string, valor: string, unidad: string }) {
    return (
        <View style={styles.miniStat}>
            <Icon color={color} width={16} height={16} />
            <Text style={styles.miniStatValor}>
                {valor} <Text style={[styles.miniStatUnidad, { color }]}>{unidad}</Text>
            </Text>
        </View>
    );
}

type BarraAportacionProps = {
    Icon: IconComponent,
    color: string,
    label: string,
    antes: number,    // acumulado del día antes de esta lata
    aporte: number,   // lo que suma esta lata
    max: number,      // límite diario de referencia
    unidad: string,
};

/** Barra del día: lo que ya llevabas (color atenuado) + lo que añade esta lata (color pleno). */
function BarraAportacion({ Icon, color, label, antes, aporte, max, unidad }: BarraAportacionProps) {
    const total = antes + aporte;
    const pctAntes = Math.min(100, (antes / max) * 100);
    const pctAporte = Math.min(100 - pctAntes, (aporte / max) * 100);
    const superaLimite = total > max;

    return (
        <View style={styles.barra}>
            <View style={styles.barraLabelRow}>
                <Icon color={color} width={16} height={16} />
                <Text style={styles.barraLabel}>{label}</Text>
                <Text style={styles.barraValor}>
                    {formatear(total)}<Text style={styles.barraMax}> / {max} {unidad}</Text>
                </Text>
            </View>
            <View style={styles.barraTrack}>
                <View style={[styles.barraSegmento, styles.barraSegmentoAntes, { width: `${pctAntes}%`, backgroundColor: color }]} />
                <View style={[styles.barraSegmento, { width: `${pctAporte}%`, backgroundColor: color }]} />
            </View>
            <Text style={[styles.barraNota, superaLimite && styles.barraNotaAviso]}>
                {superaLimite
                    ? `Con esta lata superaste el límite diario (+${formatear(aporte)} ${unidad})`
                    : `Esta lata: +${formatear(aporte)} ${unidad}`}
            </Text>
        </View>
    );
}

export default ConsumoDetailScreen;
