/**
 * Detalle de un nutriente (cafeína o azúcar): consumo de hoy, gráfica por día
 * y lista de consumos. Se abre desde la tarjeta cafeína/azúcar de Inicio.
 */

import { View } from 'react-native';
import DetailHeader from '../components/DetailHeader';
import type { NutrienteTipo } from '../navigation/routes';
import sharedStyles from '../styles';

const styles = sharedStyles.detailScreen;

type Props = {
    tipo: NutrienteTipo,
}

function NutrientScreen({ tipo }: Props) {
    return (
        <View style={styles.container}>
            <DetailHeader title={tipo === 'cafeina' ? 'Cafeína' : 'Azúcar'} />
        </View>
    );
}

export default NutrientScreen;
