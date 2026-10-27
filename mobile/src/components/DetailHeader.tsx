import { Pressable, Text, View } from 'react-native';
import ChevronLeftIcon from '../assets/icons/chevron-left.svg';
import { useStackNavigation } from '../navigation/StackNavigation';
import sharedStyles from '../styles';
import colors from '../colors';

const styles = sharedStyles.detailHeader;

type Props = {
    title?: string,
}

/** Cabecera de las vistas de detalle: botón de volver (48dp) + título centrado (opcional). */
function DetailHeader({ title }: Props) {
    const { goBack } = useStackNavigation();
    return (
        <View style={styles.header}>
            <Pressable
                style={styles.iconButton}
                onPress={goBack}
                accessibilityRole="button"
                accessibilityLabel="Volver">
                <ChevronLeftIcon color={colors.text} width={24} height={24} />
            </Pressable>
            <Text style={styles.title} numberOfLines={1}>{title}</Text>
            {/* Hueco del mismo ancho que el botón para que el título quede centrado */}
            <View style={styles.iconButton} />
        </View>
    );
}

export default DetailHeader;
