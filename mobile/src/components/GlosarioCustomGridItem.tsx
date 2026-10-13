import { Image, ImageSourcePropType, Pressable, Text, View } from 'react-native';
import sharedStyles from '../styles';
import colors from '../colors';
import LockIcon from '../assets/icons/lock.svg';
import UnlockIcon from '../assets/icons/unlock.svg';

const styles = sharedStyles.glossary;

type Props = {
    sabor: string,
    categoria: string | null,
    imagen: ImageSourcePropType | null,
    blocked: boolean | false,
    onPress?: () => void,
}

function GlosarioCustomGridItem({ sabor, categoria, imagen, blocked, onPress }: Props) {
    return (
        <Pressable style={styles.gridItemContainer} onPress={onPress} accessibilityRole="button">
            {imagen && <Image source={imagen} style={styles.gridItemImagen} resizeMode="contain" />}
            <View style={styles.gridItemTexts}>
                <Text style={styles.gridItemSabor} numberOfLines={2}>{sabor}</Text>
                {categoria && <Text style={styles.gridItemCategoria} numberOfLines={1}>{categoria}</Text>}
            </View>
            <View style={[styles.badge, blocked ? styles.badgeLocked : styles.badgeUnlocked]}>
                {blocked
                    ? <LockIcon color={colors.textMuted} width={12} height={12} />
                    : <UnlockIcon color={colors.primary} width={12} height={12} />}
                <Text style={[styles.badgeText, blocked ? styles.badgeTextLocked : styles.badgeTextUnlocked]}>
                    {blocked ? 'Bloqueado' : 'Desbloqueado'}
                </Text>
            </View>
        </Pressable>
    );
}

export default GlosarioCustomGridItem;