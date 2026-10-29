/**
 * Ficha de un producto del catálogo. Se abre desde el Glosario y desde
 * Detalle de consumo. No enlaza de vuelta a Detalle de consumo (evita ciclos).
 *
 * Diseño: "Ficha de Monster Energy Original" (Dashboard app monster tracker).
 * Solo pinta datos que existen en el catálogo local: sin columnas de grasas,
 * proteínas ni ingredientes en el modelo, así que la tabla nutricional usa
 * azúcares/sal/sodio y la sección desplegable lista NutrientesExtraJson.
 */

import { ComponentType, useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, Text, ToastAndroid, View } from 'react-native';
import type { SvgProps } from 'react-native-svg';
import DetailHeader from '../components/DetailHeader';
import { useStackNavigation } from '../navigation/StackNavigation';
import { getCatalogoByIdLocal, getUnlockedDrinks } from '../database/catalogRepository';
import type { CatalogoResponse } from '../services/catalogApi';
import imagenesMonster from '../assets/imagenesMonster';
import sharedStyles from '../styles';
import colors from '../colors';
import EnergyIcon from '../assets/icons/energy.svg';
import SugarIcon from '../assets/icons/sugar.svg';
import FlameIcon from '../assets/icons/flame.svg';
import LockIcon from '../assets/icons/lock.svg';
import UnlockIcon from '../assets/icons/unlock.svg';
import ClipboardListIcon from '../assets/icons/clipboard-list.svg';
import LeafIcon from '../assets/icons/leaf.svg';
import ChevronDownIcon from '../assets/icons/chevron-down.svg';
import ChevronRightIcon from '../assets/icons/chevron-right.svg';
import InfoIcon from '../assets/icons/info.svg';
import CircleCheckIcon from '../assets/icons/circle-check.svg';
import FlaskIcon from '../assets/icons/flask-conical.svg';
import ChartIcon from '../assets/icons/chart-column.svg';
import PlusIcon from '../assets/icons/plus.svg';
import { postConsumoLocal } from '../database/consumoRepository';

const styles = sharedStyles.productDetail;

const SIN_DATO = '—';

/** Claves conocidas de NutrientesExtraJson → etiqueta, unidad y código de vitamina (si lo es). */
const EXTRAS: Record<string, { label: string; unit: 'mg' | 'µg' | '%'; factor?: number; vitamina?: string }> = {
    niacinMgPerCan: { label: 'Niacina (B3)', unit: 'mg', vitamina: 'B3' },
    riboflavinMgPerCan: { label: 'Riboflavina (B2)', unit: 'mg', vitamina: 'B2' },
    pantothenicAcidMgPerCan: { label: 'Ácido pantoténico (B5)', unit: 'mg', vitamina: 'B5' },
    vitaminB6MgPerCan: { label: 'Vitamina B6', unit: 'mg', vitamina: 'B6' },
    vitaminB12MgPerCan: { label: 'Vitamina B12', unit: 'µg', factor: 1000, vitamina: 'B12' },
    magnesiumMgPerCan: { label: 'Magnesio', unit: 'mg' },
    taurinePercent: { label: 'Taurina', unit: '%' },
    panaxGinsengPercent: { label: 'Ginseng (Panax)', unit: '%' },
    lCarnitineTartratePercent: { label: 'L-carnitina', unit: '%' },
    guaranaSeedExtractPercent: { label: 'Extracto de guaraná', unit: '%' },
};

type Props = {
    idMonster: number,
}

/** Número con coma decimal y como mucho 2 decimales ("0,95"); null → "—". */
function formatNumero(valor: number | null | undefined): string {
    if (valor === null || valor === undefined) {
        return SIN_DATO;
    }
    return String(Math.round(valor * 100) / 100).replace('.', ',');
}

function parseExtras(json: string | null): Record<string, number> {
    if (!json) {
        return {};
    }
    try {
        return JSON.parse(json);
    } catch {
        return {};
    }
}

/** Quita del sabor el prefijo de su línea ("Ultra Peachy Keen" en Monster Ultra → "Peachy Keen"). */
function saborSinLinea(sabor: string, categoria: string | null): string {
    const linea = categoria?.split(' ').find(palabra => palabra !== 'Monster');
    return linea && sabor.startsWith(`${linea} `) ? sabor.slice(linea.length + 1) : sabor;
}

function ProductDetailScreen({ idMonster }: Props) {
    const { push } = useStackNavigation();
    const [producto, setProducto] = useState<CatalogoResponse | null>(null);
    const [desbloqueado, setDesbloqueado] = useState(false);
    const [extrasAbierto, setExtrasAbierto] = useState(false);
    const [guardando, setGuardando] = useState(false);

    // Dentro del efecto porque dependen de idMonster (la ruta se reutiliza con otro id, ver pushRoute)
    useEffect(() => {
        async function cargarProducto() {
            try {
                setProducto(await getCatalogoByIdLocal(idMonster));
            } catch {
                ToastAndroid.show('Error al cargar el producto', ToastAndroid.LONG);
            }
        }

        async function cargarDesbloqueado() {
            try {
                const unlocked = await getUnlockedDrinks();
                setDesbloqueado(unlocked.some(u => u.id === idMonster));
            } catch {
                ToastAndroid.show('Error al cargar los elementos desbloqueados', ToastAndroid.LONG);
            }
        }

        cargarProducto();
        cargarDesbloqueado();
    }, [idMonster]);

    async function handleAddToHistory() {
        if (!producto || guardando) return;   // evita dobles toques mientras guarda
        setGuardando(true);
        try {
            await postConsumoLocal(producto.id, 1);
            setDesbloqueado(true);            // el chip pasa a "Desbloqueado" sin recargar
            ToastAndroid.show(`Añadido: ${producto.sabor ?? producto.nombre}`, ToastAndroid.SHORT);
        } catch {
            ToastAndroid.show('Error al añadir al historial', ToastAndroid.LONG);
        } finally {
            setGuardando(false);
        }
    }

    if (!producto) {
        return (
            <View style={styles.container}>
                <DetailHeader />
            </View>
        );
    }

    const sabor = producto.sabor ?? producto.nombre;
    const imagen = imagenesMonster[sabor] ?? null;
    const nutricion = producto.nutricion;
    const ml = nutricion?.servingSizeMl ?? null;
    const extras = parseExtras(nutricion?.nutrientesExtraJson ?? null);
    const extrasConocidos = Object.keys(EXTRAS).filter(k => extras[k] !== undefined);
    const vitaminas = extrasConocidos.map(k => EXTRAS[k].vitamina).filter(v => v !== undefined);

    // Valores de etiqueta "por 100 ml" → por lata, igual que se hizo con el resto al sembrar
    const porLata = (por100ml: number | undefined) =>
        por100ml !== undefined && ml !== null ? (por100ml * ml) / 100 : null;
    const sal = porLata(extras.saltGPer100ml);
    const hidratos = porLata(extras.carbohydratesGPer100ml);
    const sinAzucar = nutricion?.azucar === 0;

    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Garras de fondo detrás del hero */}
                <Image
                    source={require('../assets/images/monster-claws.png')}
                    style={styles.heroWatermark}
                    resizeMode="contain"
                />
                <DetailHeader />

                {/* Hero: lata + nombre + chips */}
                <View style={styles.hero}>
                    {imagen && <Image source={imagen} style={styles.heroImagen} resizeMode="contain" />}
                    <View style={styles.heroTexts}>
                        {producto.categoria && (
                            <View style={styles.categoriaPill}>
                                <Text style={styles.categoriaPillText}>{producto.categoria}</Text>
                            </View>
                        )}
                        <Text style={styles.heroMarca}>Monster Energy</Text>
                        <Text style={styles.heroSabor}>{saborSinLinea(sabor, producto.categoria)}</Text>
                        {ml !== null && <Text style={styles.heroSubtitulo}>Lata de {ml} ml</Text>}
                        <View style={styles.chips}>
                            <Chip Icon={EnergyIcon} label="Energía" />
                            {nutricion?.azucar !== null && nutricion?.azucar !== undefined && (
                                sinAzucar
                                    ? <Chip Icon={CircleCheckIcon} label="Sin azúcar" />
                                    : <Chip Icon={SugarIcon} label="Con azúcar" />
                            )}
                            {desbloqueado
                                ? <Chip Icon={UnlockIcon} label="Desbloqueado" />
                                : <Chip Icon={LockIcon} label="Bloqueado" muted />}
                        </View>
                    </View>
                </View>

                {/* Cafeína / Azúcar / Calorías */}
                <View style={[styles.card, styles.statsCard]}>
                    <Stat Icon={EnergyIcon} color={colors.primary} label="Cafeína"
                        valor={formatNumero(nutricion?.cafeina)} unidad="mg"
                        nota={ml !== null ? `por lata (${ml} ml)` : 'por lata'} />
                    <View style={styles.statDivider} />
                    <Stat Icon={SugarIcon} color={colors.secondary} label="Azúcar"
                        valor={formatNumero(nutricion?.azucar)} unidad="g" nota="por lata" />
                    <View style={styles.statDivider} />
                    <Stat Icon={FlameIcon} color={colors.warning} label="Calorías"
                        valor={formatNumero(nutricion?.calorias)} unidad="kcal" nota="por lata" />
                </View>

                {/* Información nutricional */}
                <View style={styles.card}>
                    <View style={styles.cardHeader}>
                        <ClipboardListIcon color={colors.primary} width={22} height={22} />
                        <Text style={styles.cardTitle}>Información nutricional</Text>
                        {ml !== null && <Text style={styles.cardHeaderNote}>por {ml} ml</Text>}
                    </View>
                    <View style={styles.cardHeaderDivider} />
                    <View style={styles.nutriRow}>
                        <NutriCol label="Energía" valor={formatNumero(nutricion?.calorias)} unidad="kcal" />
                        <View style={styles.nutriDivider} />
                        <NutriCol label="Hidratos" valor={formatNumero(hidratos)} unidad="g"
                            nota={`azúcares: ${formatNumero(nutricion?.azucar)} g`} />
                        <View style={styles.nutriDivider} />
                        <NutriCol label="Sal" valor={formatNumero(sal)} unidad="g" />
                        <View style={styles.nutriDivider} />
                        <NutriCol label="Sodio" valor={formatNumero(nutricion?.sodio)} unidad="mg" />
                    </View>
                </View>

                {/* Vitaminas y extras (desplegable) */}
                {extrasConocidos.length > 0 && (
                    <Pressable
                        style={styles.card}
                        onPress={() => setExtrasAbierto(abierto => !abierto)}
                        accessibilityRole="button"
                        accessibilityState={{ expanded: extrasAbierto }}>
                        <View style={styles.cardHeader}>
                            <LeafIcon color={colors.primary} width={22} height={22} />
                            <Text style={styles.cardTitle}>Vitaminas y extras</Text>
                            <View style={extrasAbierto && styles.chevronAbierto}>
                                <ChevronDownIcon color={colors.textMuted} width={20} height={20} />
                            </View>
                        </View>
                        {extrasAbierto
                            ? extrasConocidos.map(k => (
                                <View key={k} style={styles.extraRow}>
                                    <Text style={styles.extraLabel}>{EXTRAS[k].label}</Text>
                                    <Text style={styles.extraValor}>
                                        {formatNumero(extras[k] * (EXTRAS[k].factor ?? 1))} {EXTRAS[k].unit}
                                    </Text>
                                </View>
                            ))
                            : <Text style={styles.cardBodyText} numberOfLines={2}>
                                {extrasConocidos.map(k => EXTRAS[k].label).join(', ')}.
                            </Text>}
                    </Pressable>
                )}

                {/* Sobre la bebida */}
                <View style={styles.card}>
                    <View style={styles.cardHeader}>
                        <InfoIcon color={colors.primary} width={22} height={22} />
                        <Text style={styles.cardTitle}>Sobre la bebida</Text>
                    </View>
                    <Text style={styles.cardBodyText}>
                        {producto.descripcion ?? 'Todavía no hay descripción para este producto.'}
                    </Text>
                    <View style={styles.featuresRow}>
                        {nutricion?.azucar !== null && nutricion?.azucar !== undefined && (
                            <Feature Icon={sinAzucar ? CircleCheckIcon : SugarIcon}
                                label={sinAzucar ? 'Sin azúcar' : 'Con azúcar'} />
                        )}
                        <Feature Icon={FlaskIcon} label="Con cafeína" />
                        {vitaminas.length > 0 && (
                            <Feature Icon={LeafIcon} label={`Con vitaminas ${vitaminas.join(', ')}`} />
                        )}
                    </View>
                </View>

                {/* Línea + enlace a estadísticas */}
                <View style={[styles.card, styles.lineaCard]}>
                    <Image
                        source={require('../assets/images/monster-claws.png')}
                        style={styles.lineaLogo}
                        resizeMode="contain"
                    />
                    <View style={styles.lineaTexts}>
                        <Text style={styles.lineaNombre} numberOfLines={1}>{producto.categoria ?? 'Monster Energy'}</Text>
                        <Text style={styles.lineaLabel}>Línea</Text>
                    </View>
                    <Pressable
                        style={styles.lineaButton}
                        onPress={() => push({ name: 'estadisticas', idMonster })}
                        accessibilityRole="button">
                        <ChartIcon color={colors.text} width={16} height={16} />
                        <Text style={styles.lineaButtonText}>Estadísticas</Text>
                        <ChevronRightIcon color={colors.textMuted} width={16} height={16} />
                    </Pressable>
                </View>
            </ScrollView>

            {/* TODO: registrar el consumo en el historial (aún sin funcionalidad) */}
            <View style={styles.footer}>
                <Pressable style={[styles.addButton, guardando && { opacity: 0.6 }]} accessibilityRole="button"
                    onPress={handleAddToHistory} disabled={guardando}>
                    <PlusIcon color={colors.background} width={22} height={22} />
                    <Text style={styles.addButtonText}>Añadir al historial</Text>
                </Pressable>
            </View>
        </View>
    );
}

type IconComponent = ComponentType<SvgProps>;

function Chip({ Icon, label, muted }: { Icon: IconComponent, label: string, muted?: boolean }) {
    return (
        <View style={styles.chip}>
            <Icon color={muted ? colors.textMuted : colors.primary} width={14} height={14} />
            <Text style={[styles.chipText, muted && styles.chipTextMuted]}>{label}</Text>
        </View>
    );
}

type StatProps = { Icon: IconComponent, color: string, label: string, valor: string, unidad: string, nota: string };

function Stat({ Icon, color, label, valor, unidad, nota }: StatProps) {
    return (
        <View style={styles.stat}>
            <View style={styles.statLabelRow}>
                <Icon color={color} width={18} height={18} />
                <Text style={styles.statLabel}>{label}</Text>
            </View>
            <Text style={styles.statValor} numberOfLines={1} adjustsFontSizeToFit>
                {valor} <Text style={[styles.statUnidad, { color }]}>{unidad}</Text>
            </Text>
            <Text style={styles.statNota}>{nota}</Text>
        </View>
    );
}

function NutriCol({ label, valor, unidad, nota }: { label: string, valor: string, unidad: string, nota?: string }) {
    return (
        <View style={styles.nutriCol}>
            <Text style={styles.nutriLabel} numberOfLines={1}>{label}</Text>
            <Text style={styles.nutriValor}>
                {valor}{valor !== SIN_DATO && <Text style={styles.nutriUnidad}> {unidad}</Text>}
            </Text>
            {nota && <Text style={styles.nutriNota}>{nota}</Text>}
        </View>
    );
}

function Feature({ Icon, label }: { Icon: IconComponent, label: string }) {
    return (
        <View style={styles.feature}>
            <View style={styles.featureIcon}>
                <Icon color={colors.primary} width={18} height={18} />
            </View>
            <Text style={styles.featureText}>{label}</Text>
        </View>
    );
}

export default ProductDetailScreen;
