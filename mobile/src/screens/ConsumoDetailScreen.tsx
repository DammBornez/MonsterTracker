/**
 * Detalle de un consumo concreto (fecha, impacto en el día, nutrición).
 * Se abre desde las filas de Inicio, Historial, Nutriente y Detalle de día.
 */

import { View } from 'react-native';
import DetailHeader from '../components/DetailHeader';
import LinkButton from '../components/LinkButton';
import { useStackNavigation } from '../navigation/StackNavigation';
import sharedStyles from '../styles';

const styles = sharedStyles.detailScreen;

type Props = {
    idConsumo: number,
    idMonster: number,
}

function ConsumoDetailScreen({ idMonster }: Props) {
    const { push } = useStackNavigation();

    return (
        <View style={styles.container}>
            <DetailHeader title="Detalle de consumo" />
            <View style={styles.body}>
                <LinkButton label="Ver ficha del producto" onPress={() => push({ name: 'fichaProducto', idMonster })} />
                <LinkButton label="Estadísticas de este sabor" onPress={() => push({ name: 'estadisticas', idMonster })} />
            </View>
        </View>
    );
}

export default ConsumoDetailScreen;
