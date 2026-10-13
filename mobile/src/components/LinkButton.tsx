import { Pressable, Text } from 'react-native';
import sharedStyles from '../styles';

const styles = sharedStyles.detailScreen;

type Props = {
    label: string,
    onPress: () => void,
}

/** Fila pulsable "Texto ›" para enlazar a otra vista de detalle. */
function LinkButton({ label, onPress }: Props) {
    return (
        <Pressable style={styles.linkButton} onPress={onPress} accessibilityRole="button">
            <Text style={styles.linkButtonText}>{label}</Text>
            <Text style={styles.linkButtonChevron}>›</Text>
        </Pressable>
    );
}

export default LinkButton;
