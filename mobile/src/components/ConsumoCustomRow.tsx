import { Image, ImageSourcePropType, Pressable, Text, View } from 'react-native';
import sharedStyles from '../styles';
import colors from '../colors';
import EnergyIcon from '../assets/icons/energy.svg';
import SugarIcon from '../assets/icons/sugar.svg';

const styles = sharedStyles.consumoCustomRow;

type Props = {
    sabor: string,
    fecha: string,
    imagen: ImageSourcePropType | null,
    cafeinaMg: number,
    azucarG: number,
    onPress?: () => void,
}

function ConsumoCustomRow({ sabor, fecha, imagen, cafeinaMg, azucarG, onPress }: Props) {
    return (
        <Pressable style={styles.container} onPress={onPress} accessibilityRole="button">
            {imagen && <Image source={imagen} style={styles.imagen} resizeMode="contain" />}
            <View style={styles.info}>
                <Text style={styles.sabor}>{sabor}</Text>
                <Text style={styles.fecha}>{fecha}</Text>
            </View>
            <View style={styles.stats}>
                <View style={styles.statBlock}>
                    <EnergyIcon color={colors.primary} width={16.8} height={16.8} style={styles.statIcon} />
                    <View>
                        <Text style={styles.statValue}>{cafeinaMg} mg</Text>
                        <Text style={styles.statLabel}>cafeína</Text>
                    </View>
                </View>
                <View style={styles.statBlock}>
                    <SugarIcon color={colors.secondary} width={16.8} height={16.8} style={styles.statIcon} />
                    <View>
                        <Text style={styles.statValue}>{azucarG} g</Text>
                        <Text style={styles.statLabel}>azúcar</Text>
                    </View>
                </View>
            </View>
            <Text style={styles.chevron}>›</Text>
        </Pressable>
    );
}

export default ConsumoCustomRow;
