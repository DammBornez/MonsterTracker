/**
 * Ficha de un producto del catálogo. Se abre desde el Glosario y desde
 * Detalle de consumo. No enlaza de vuelta a Detalle de consumo (evita ciclos).
 */

import { View } from 'react-native';
import DetailHeader from '../components/DetailHeader';
import LinkButton from '../components/LinkButton';
import { useStackNavigation } from '../navigation/StackNavigation';
import sharedStyles from '../styles';

const styles = sharedStyles.detailScreen;

type Props = {
    idMonster: number,
}

function ProductDetailScreen({ idMonster }: Props) {
    const { push } = useStackNavigation();

    return (
        <View style={styles.container}>
            <DetailHeader title="Ficha de producto" />
            <View style={styles.body}>
                <LinkButton label="Estadísticas de este sabor" onPress={() => push({ name: 'estadisticas', idMonster })} />
            </View>
        </View>
    );
}

export default ProductDetailScreen;
