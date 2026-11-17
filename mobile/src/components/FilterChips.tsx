import { Pressable, ScrollView, Text, View } from 'react-native';
import sharedStyles from '../styles';
import colors from '../colors';
import CalendarIcon from '../assets/icons/calendar.svg';

const styles = sharedStyles.filterChips;

type Props = {
    options: string[],
    selected: string,
    onSelect: (option: string) => void,
    horizontalPadding?: number,
    /** Si se pasa, muestra un icono de calendario a la derecha de los chips (filtros por fecha). */
    onPressCalendario?: () => void,
    /** Hay una franja de fechas concreta aplicada: el icono pasa de blanco a verde. */
    calendarioActivo?: boolean,
    /** Texto de la franja aplicada, que se muestra bajo los chips cuando el calendario está activo. */
    textoCalendario?: string,
}

function FilterChips({ options, selected, onSelect, horizontalPadding = 20, onPressCalendario, calendarioActivo = false, textoCalendario }: Props) {
    return (
        <View>
            <View style={styles.fila}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.scroll}
                    contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}>
                    {options.map(option => (
                        <Pressable
                            key={option}
                            onPress={() => onSelect(option)}
                            style={[styles.chip, option === selected && styles.chipActive]}>
                            <Text style={[styles.chipText, option === selected && styles.chipTextActive]}>
                                {option}
                            </Text>
                        </Pressable>
                    ))}
                </ScrollView>
                {onPressCalendario && (
                    <Pressable
                        onPress={onPressCalendario}
                        hitSlop={8}
                        style={[styles.calendario, { marginRight: horizontalPadding }, calendarioActivo && styles.calendarioActivo]}
                        accessibilityRole="button"
                        accessibilityLabel="Elegir fechas"
                        accessibilityState={{ selected: calendarioActivo }}>
                        <CalendarIcon color={calendarioActivo ? colors.primary : colors.text} width={20} height={20} />
                    </Pressable>
                )}
            </View>
            {calendarioActivo && textoCalendario && (
                <Text style={[styles.textoCalendario, { paddingHorizontal: horizontalPadding }]}>{textoCalendario}</Text>
            )}
        </View>
    );
}

export default FilterChips;
