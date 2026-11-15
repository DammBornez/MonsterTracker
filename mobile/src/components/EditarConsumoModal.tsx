/**
 * Ventana flotante "Editar consumo" (diseño: Dashboard app monster tracker /
 * "Editar consumo de Monster Energy"). Campos compactos tipo desplegable; al pulsar
 * uno se abre debajo, dentro de la misma ventana, su selector:
 *   - Fecha → calendario (react-native-ui-datepicker)
 *   - Hora  → ruedas de hora y minutos (react-native-ui-datepicker)
 *   - Monster → grid de 3 columnas con las latas del catálogo
 * Usa los estilos compartidos de `modal` (mismo aspecto que el resto de ventanas de la app).
 */

import { ComponentRef, useEffect, useMemo, useRef, useState } from 'react';
import { Image, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import DateTimePicker, { DateType, useDefaultStyles } from 'react-native-ui-datepicker';
import dayjs from 'dayjs';
import sharedStyles from '../styles';
import colors from '../colors';
import PencilIcon from '../assets/icons/pencil.svg';
import XIcon from '../assets/icons/x.svg';
import CalendarIcon from '../assets/icons/calendar.svg';
import ClockIcon from '../assets/icons/clock.svg';
import ChevronDownIcon from '../assets/icons/chevron-down.svg';
import ChevronLeftIcon from '../assets/icons/chevron-left.svg';
import ChevronRightIcon from '../assets/icons/chevron-right.svg';
import CircleCheckIcon from '../assets/icons/circle-check.svg';
import SaveIcon from '../assets/icons/save.svg';
import imagenesMonster from '../assets/imagenesMonster';
import { getAllCatalogoLocal } from '../database/catalogRepository';
import { updateConsumoLocal } from '../database/consumoRepository';
import type { CatalogoResponse } from '../services/catalogApi';

const modalStyles = sharedStyles.modal;
const styles = sharedStyles.editarConsumo;

const COLUMNAS_GRID = 3;
const HUECO_GRID = 8;

type Panel = 'fecha' | 'hora' | 'monster' | null;

export type ConsumoEditable = {
    id: number,
    idMonster: number,
    fechaConsumo: string,
};

type Props = {
    /** Entrada a editar; null = ventana cerrada. */
    consumo: ConsumoEditable | null,
    onClose: () => void,
    /** Se llama tras guardar correctamente, para que la pantalla recargue sus datos. */
    onGuardado: () => void,
};

function etiqueta(producto: CatalogoResponse): string {
    return producto.sabor ?? producto.nombre;
}

function EditarConsumoModal({ consumo, onClose, onGuardado }: Props) {
    const [catalogo, setCatalogo] = useState<CatalogoResponse[]>([]);
    const [fecha, setFecha] = useState(new Date());
    const [idMonster, setIdMonster] = useState<number | null>(null);
    const [panel, setPanel] = useState<Panel>(null);
    const [error, setError] = useState<string | null>(null);
    const [guardando, setGuardando] = useState(false);
    const [anchoGrid, setAnchoGrid] = useState(0);
    const gridRef = useRef<ComponentRef<typeof ScrollView>>(null);
    const yaDesplazado = useRef(false); // solo se desplaza al seleccionado al abrir el grid, no en cada toque

    // Estilos por defecto del calendario (tema oscuro) con los colores de la app por encima
    const estilosPorDefecto = useDefaultStyles('dark');
    const estilosCalendario = useMemo(
        () => ({ ...estilosPorDefecto, ...sharedStyles.calendario }),
        [estilosPorDefecto],
    );

    useEffect(() => {
        getAllCatalogoLocal()
            .then(data => setCatalogo([...data].sort((a, b) => etiqueta(a).localeCompare(etiqueta(b)))))
            .catch(() => setError('Error al cargar el catálogo'));
    }, []);

    // Cada vez que se abre con una entrada, partir de sus valores actuales y con todo plegado
    useEffect(() => {
        if (consumo) {
            setFecha(new Date(consumo.fechaConsumo));
            setIdMonster(consumo.idMonster);
            setPanel(null);
            setError(null);
        }
    }, [consumo]);

    function alternarPanel(p: Panel) {
        if (p === 'monster') {
            yaDesplazado.current = false;
        }
        setPanel(actual => (actual === p ? null : p));
    }

    // El calendario solo cambia el día (conserva la hora); las ruedas solo la hora (conservan el día)
    function cambiarDia({ date }: { date: DateType }) {
        if (!date) {
            return;
        }
        const elegido = dayjs(date);
        const nueva = new Date(fecha);
        nueva.setFullYear(elegido.year(), elegido.month(), elegido.date());
        setFecha(nueva);
        setPanel(null);
    }

    function cambiarHora({ date }: { date: DateType }) {
        if (!date) {
            return;
        }
        const elegido = dayjs(date);
        const nueva = new Date(fecha);
        nueva.setHours(elegido.hour(), elegido.minute(), 0, 0);
        setFecha(nueva);
    }

    function elegirMonster(id: number) {
        setIdMonster(id);
        setPanel(null);
    }

    const esFutura = fecha.getTime() > Date.now();
    const puedeGuardar = consumo !== null && idMonster !== null && !esFutura && !guardando;

    async function guardar() {
        if (!consumo || idMonster === null || !puedeGuardar) {
            return;
        }
        setGuardando(true);
        try {
            await updateConsumoLocal(consumo.id, idMonster, fecha.toISOString());
            onGuardado();
        } catch {
            setError('Error al guardar los cambios');
        } finally {
            setGuardando(false);
        }
    }

    const productoSeleccionado = catalogo.find(p => p.id === idMonster);
    const imagenSeleccionada = productoSeleccionado?.sabor ? imagenesMonster[productoSeleccionado.sabor] : undefined;
    // Redondeo hacia abajo (y 1px de margen): con decimales y bordes finos la 3ª celda no cabía y saltaba de fila
    const anchoCelda = anchoGrid > 0 ? Math.floor((anchoGrid - HUECO_GRID * (COLUMNAS_GRID - 1)) / COLUMNAS_GRID) - 1 : 0;

    return (
        <Modal
            visible={consumo !== null}
            transparent
            animationType="fade"
            statusBarTranslucent
            navigationBarTranslucent
            onRequestClose={onClose}>
            <View style={modalStyles.overlay}>
                <View style={modalStyles.card}>
                    {/* Cabecera */}
                    <View style={modalStyles.header}>
                        <PencilIcon color={colors.primary} width={26} height={26} style={modalStyles.headerIcon} />
                        <View style={modalStyles.headerTexts}>
                            <Text style={modalStyles.headerTitle}>Editar consumo</Text>
                            <Text style={modalStyles.headerSubtitle}>Modifica los detalles de este registro.</Text>
                        </View>
                        <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel="Cerrar">
                            <XIcon color={colors.text} width={22} height={22} />
                        </Pressable>
                    </View>

                    <ScrollView style={styles.cuerpo} nestedScrollEnabled keyboardShouldPersistTaps="handled">
                        {/* Fecha y hora */}
                        <View style={styles.etiquetaFila}>
                            <CalendarIcon color={colors.text} width={18} height={18} />
                            <Text style={styles.etiqueta}>Fecha y hora</Text>
                        </View>
                        <View style={styles.campoDoble}>
                            <Pressable
                                style={[styles.campoMitad, panel === 'fecha' && styles.campoActivo]}
                                onPress={() => alternarPanel('fecha')}
                                accessibilityRole="button">
                                <Text style={styles.campoTexto}>{dayjs(fecha).locale('es').format('D MMM YYYY')}</Text>
                                <ChevronDownIcon color={colors.text} width={18} height={18} />
                            </Pressable>
                            <View style={styles.campoSeparador} />
                            <Pressable
                                style={[styles.campoMitad, panel === 'hora' && styles.campoActivo]}
                                onPress={() => alternarPanel('hora')}
                                accessibilityRole="button">
                                <ClockIcon color={colors.text} width={18} height={18} />
                                <Text style={[styles.campoTexto, styles.campoTextoHora]}>{dayjs(fecha).format('HH:mm')}</Text>
                                <ChevronDownIcon color={colors.text} width={18} height={18} />
                            </Pressable>
                        </View>

                        {panel === 'fecha' && (
                            <DateTimePicker
                                mode="single"
                                date={fecha}
                                onChange={cambiarDia}
                                locale="es"
                                firstDayOfWeek={1}
                                maxDate={new Date()}
                                containerHeight={230}
                                style={styles.panel}
                                styles={estilosCalendario}
                                components={{
                                    IconPrev: <ChevronLeftIcon color={colors.text} width={20} height={20} />,
                                    IconNext: <ChevronRightIcon color={colors.text} width={20} height={20} />,
                                }}
                            />
                        )}

                        {panel === 'hora' && (
                            <DateTimePicker
                                mode="single"
                                date={fecha}
                                onChange={cambiarHora}
                                timePicker
                                initialView="time"
                                hideHeader
                                locale="es"
                                containerHeight={180}
                                style={styles.panel}
                                styles={estilosCalendario}
                            />
                        )}

                        {/* Monster */}
                        <View style={styles.monsterFila}>
                            <View style={styles.miniatura}>
                                {imagenSeleccionada && <Image source={imagenSeleccionada} style={styles.miniaturaImagen} resizeMode="contain" />}
                            </View>
                            <View style={styles.monsterColumna}>
                                <Text style={styles.etiquetaMonster}>Monster</Text>
                                <Pressable
                                    style={[styles.campo, panel === 'monster' && styles.campoActivo]}
                                    onPress={() => alternarPanel('monster')}
                                    accessibilityRole="button">
                                    <Text style={styles.campoTexto} numberOfLines={1}>
                                        {productoSeleccionado ? etiqueta(productoSeleccionado) : 'Elige una Monster'}
                                    </Text>
                                    <ChevronDownIcon color={colors.text} width={18} height={18} />
                                </Pressable>
                            </View>
                        </View>

                        {panel === 'monster' && (
                            <ScrollView
                                ref={gridRef}
                                style={[styles.panel, styles.grid]}
                                contentContainerStyle={[styles.gridContenido, { gap: HUECO_GRID }]}
                                nestedScrollEnabled
                                onLayout={e => setAnchoGrid(e.nativeEvent.layout.width - 2 * HUECO_GRID)}>
                                {anchoCelda > 0 && catalogo.map(item => {
                                    const seleccionado = item.id === idMonster;
                                    const imagen = item.sabor ? imagenesMonster[item.sabor] : undefined;
                                    return (
                                        <Pressable
                                            key={item.id}
                                            style={[styles.celda, { width: anchoCelda }, seleccionado && styles.celdaSeleccionada]}
                                            onPress={() => elegirMonster(item.id)}
                                            onLayout={seleccionado ? e => {
                                                if (!yaDesplazado.current) {
                                                    yaDesplazado.current = true;
                                                    gridRef.current?.scrollTo({ y: Math.max(0, e.nativeEvent.layout.y - HUECO_GRID), animated: false });
                                                }
                                            } : undefined}
                                            accessibilityRole="radio"
                                            accessibilityState={{ selected: seleccionado }}>
                                            {imagen && <Image source={imagen} style={styles.celdaImagen} resizeMode="contain" />}
                                            <Text style={styles.celdaTexto} numberOfLines={2}>{etiqueta(item)}</Text>
                                            {seleccionado && (
                                                <View style={styles.celdaCheck}>
                                                    <CircleCheckIcon color={colors.primary} width={16} height={16} />
                                                </View>
                                            )}
                                        </Pressable>
                                    );
                                })}
                            </ScrollView>
                        )}

                        {esFutura && <Text style={styles.error}>La fecha no puede ser posterior a ahora</Text>}
                        {error && <Text style={styles.error}>{error}</Text>}
                    </ScrollView>

                    <View style={modalStyles.actions}>
                        <Pressable style={modalStyles.cancelButton} onPress={onClose} accessibilityRole="button">
                            <Text style={modalStyles.cancelButtonText}>Cancelar</Text>
                        </Pressable>
                        <Pressable
                            style={[modalStyles.submitButton, !puedeGuardar && modalStyles.submitButtonDisabled]}
                            onPress={guardar}
                            disabled={!puedeGuardar}
                            accessibilityRole="button">
                            <SaveIcon color={colors.background} width={20} height={20} />
                            <Text style={modalStyles.submitButtonText}>Guardar</Text>
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

export default EditarConsumoModal;
