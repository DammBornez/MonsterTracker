/**
 * Consumo de Monster: totales del periodo, mapa de calor por semanas y detalle
 * por día. Se abre al pulsar el mapa de calor de Inicio.
 */

import { View } from 'react-native';
import DetailHeader from '../components/DetailHeader';
import LinkButton from '../components/LinkButton';
import { useStackNavigation } from '../navigation/StackNavigation';
import sharedStyles from '../styles';

const styles = sharedStyles.detailScreen;

function HeatmapScreen() {
    const { push } = useStackNavigation();
    const hoy = new Date().toISOString().slice(0, 10);

    return (
        <View style={styles.container}>
            <DetailHeader title="Consumo de Monster" />
            <View style={styles.body}>
                {/* Provisional: luego lo abrirán las celdas, "Día con mayor consumo" y las filas por día */}
                <LinkButton label="Detalle de hoy" onPress={() => push({ name: 'detalleDia', fecha: hoy })} />
                <LinkButton label="Ver estadísticas" onPress={() => push({ name: 'estadisticas' })} />
            </View>
        </View>
    );
}

export default HeatmapScreen;
