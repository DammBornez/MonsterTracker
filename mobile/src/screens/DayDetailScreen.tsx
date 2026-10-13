/**
 * Consumos de un día concreto. Se abre desde Consumo de Monster (mapa de calor).
 */

import { View } from 'react-native';
import DetailHeader from '../components/DetailHeader';
import sharedStyles from '../styles';

const styles = sharedStyles.detailScreen;

type Props = {
    fecha: string, // YYYY-MM-DD
}

function DayDetailScreen({ fecha }: Props) {
    const [anio, mes, dia] = fecha.split('-').map(Number);
    const titulo = new Date(anio, mes - 1, dia).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'short' });

    return (
        <View style={styles.container}>
            <DetailHeader title={titulo} />
        </View>
    );
}

export default DayDetailScreen;
