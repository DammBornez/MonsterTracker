/**
 * Ventana flotante para elegir una franja de fechas concreta (calendario en modo rango).
 * La abre el icono de calendario de FilterChips en Historial y Estadísticas.
 * Usa los estilos compartidos de `modal` y `calendario` (mismo aspecto que "Editar consumo").
 */

import { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import DateTimePicker, { DateType, useDefaultStyles } from 'react-native-ui-datepicker';
import dayjs from 'dayjs';
import 'dayjs/locale/es';
import sharedStyles from '../styles';
import colors from '../colors';
import CalendarIcon from '../assets/icons/calendar.svg';
import CircleCheckIcon from '../assets/icons/circle-check.svg';
import XIcon from '../assets/icons/x.svg';
import ChevronLeftIcon from '../assets/icons/chevron-left.svg';
import ChevronRightIcon from '../assets/icons/chevron-right.svg';

const modalStyles = sharedStyles.modal;
const styles = sharedStyles.rangoFechas;

/** Franja de días elegida, ambos incluidos (medianoche local de cada día). */
export type RangoFechas = {
    desde: Date,
    hasta: Date,
};

type Props = {
    visible: boolean,
    /** Franja aplicada ahora mismo (null = ninguna), para abrir el calendario con ella marcada. */
    rango: RangoFechas | null,
    onClose: () => void,
    onAplicar: (rango: RangoFechas) => void,
    /** Quita la franja aplicada y vuelve a los filtros rápidos. */
    onQuitar: () => void,
};

/** "3 nov 2026" — fecha sin el punto de la abreviatura del mes. */
function formatoDia(fecha: Date): string {
    return dayjs(fecha).locale('es').format('D MMM YYYY').replace('.', '');
}

/** Texto corto de una franja, para mostrarlo en las pantallas ("3 nov – 15 nov 2026"). */
export function textoRango({ desde, hasta }: RangoFechas): string {
    if (dayjs(desde).isSame(hasta, 'day')) {
        return formatoDia(desde);
    }
    const mismoAnio = dayjs(desde).isSame(hasta, 'year');
    const inicio = dayjs(desde).locale('es').format(mismoAnio ? 'D MMM' : 'D MMM YYYY').replace('.', '');
    return `${inicio} – ${formatoDia(hasta)}`;
}

/** Número de días de la franja, ambos extremos incluidos. */
export function diasDelRango({ desde, hasta }: RangoFechas): number {
    return dayjs(hasta).startOf('day').diff(dayjs(desde).startOf('day'), 'day') + 1;
}

function RangoFechasModal({ visible, rango, onClose, onAplicar, onQuitar }: Props) {
    const [desde, setDesde] = useState<Date | null>(null);
    const [hasta, setHasta] = useState<Date | null>(null);

    const estilosPorDefecto = useDefaultStyles('dark');
    const estilosCalendario = useMemo(
        () => ({ ...estilosPorDefecto, ...sharedStyles.calendario }),
        [estilosPorDefecto],
    );

    // Cada vez que se abre, partir de la franja aplicada (o de nada)
    useEffect(() => {
        if (visible) {
            setDesde(rango?.desde ?? null);
            setHasta(rango?.hasta ?? null);
        }
    }, [visible, rango]);

    function cambiarRango({ startDate, endDate }: { startDate: DateType, endDate: DateType }) {
        setDesde(startDate ? dayjs(startDate).startOf('day').toDate() : null);
        setHasta(endDate ? dayjs(endDate).startOf('day').toDate() : null);
    }

    function aplicar() {
        if (!desde) {
            return;
        }
        // Con un solo día marcado, la franja es ese día
        onAplicar({ desde, hasta: hasta ?? desde });
    }

    const seleccion = desde ? { desde, hasta: hasta ?? desde } : null;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            statusBarTranslucent
            navigationBarTranslucent
            onRequestClose={onClose}>
            <View style={modalStyles.overlay}>
                <View style={modalStyles.card}>
                    {/* Cabecera */}
                    <View style={modalStyles.header}>
                        <CalendarIcon color={colors.primary} width={26} height={26} style={modalStyles.headerIcon} />
                        <View style={modalStyles.headerTexts}>
                            <Text style={modalStyles.headerTitle}>Elegir fechas</Text>
                            <Text style={modalStyles.headerSubtitle}>Marca el primer y el último día que quieres ver.</Text>
                        </View>
                        <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel="Cerrar">
                            <XIcon color={colors.text} width={22} height={22} />
                        </Pressable>
                    </View>

                    <DateTimePicker
                        mode="range"
                        startDate={desde}
                        endDate={hasta}
                        onChange={cambiarRango}
                        locale="es"
                        firstDayOfWeek={1}
                        maxDate={new Date()}
                        containerHeight={260}
                        style={styles.calendario}
                        styles={estilosCalendario}
                        components={{
                            IconPrev: <ChevronLeftIcon color={colors.text} width={20} height={20} />,
                            IconNext: <ChevronRightIcon color={colors.text} width={20} height={20} />,
                        }}
                    />

                    {/* Resumen de la franja marcada */}
                    <View style={styles.resumen}>
                        {seleccion ? (
                            <>
                                <Text style={styles.resumenTexto}>{textoRango(seleccion)}</Text>
                                <Text style={styles.resumenDias}>
                                    {diasDelRango(seleccion)} {diasDelRango(seleccion) === 1 ? 'día' : 'días'}
                                </Text>
                            </>
                        ) : (
                            <Text style={styles.resumenVacio}>Ningún día seleccionado</Text>
                        )}
                    </View>

                    {rango && (
                        <Pressable style={styles.quitar} onPress={onQuitar} accessibilityRole="button">
                            <XIcon color={colors.textMuted} width={16} height={16} />
                            <Text style={styles.quitarTexto}>Quitar filtro de fechas</Text>
                        </Pressable>
                    )}

                    <View style={modalStyles.actions}>
                        <Pressable style={modalStyles.cancelButton} onPress={onClose} accessibilityRole="button">
                            <Text style={modalStyles.cancelButtonText}>Cancelar</Text>
                        </Pressable>
                        <Pressable
                            style={[modalStyles.submitButton, !desde && modalStyles.submitButtonDisabled]}
                            onPress={aplicar}
                            disabled={!desde}
                            accessibilityRole="button">
                            <CircleCheckIcon color={colors.background} width={20} height={20} />
                            <Text style={modalStyles.submitButtonText}>Aplicar</Text>
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

export default RangoFechasModal;
