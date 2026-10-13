/**
 * Estadísticas de consumo, globales o filtradas por un producto (idMonster).
 * Vista final del flujo: no enlaza a ninguna otra vista de detalle.
 */

import { View } from 'react-native';
import DetailHeader from '../components/DetailHeader';
import sharedStyles from '../styles';

const styles = sharedStyles.detailScreen;

type Props = {
    idMonster?: number,
}

function StatsScreen(_props: Props) {
    return (
        <View style={styles.container}>
            <DetailHeader title="Estadísticas de consumo" />
        </View>
    );
}

export default StatsScreen;
