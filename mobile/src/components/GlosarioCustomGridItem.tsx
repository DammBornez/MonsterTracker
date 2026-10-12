import { Image, ImageSourcePropType, Text, View } from 'react-native';
import sharedStyles from '../styles';
import colors from '../colors';
import LockIcon from '../assets/icons/lock.svg';
import UnlockIcon from '../assets/icons/unlock.svg';

const styles = sharedStyles.glossary;

type Props = {
    sabor: string,
    imagen: ImageSourcePropType | null,
    blocked: boolean | false,
}

function GlosarioCustomGridItem({ sabor, imagen, blocked }: Props) {
    return (
        <View style={styles.gridItemContainer}>
            {imagen && <Image source={imagen} style={styles.gridItemImagen} resizeMode="contain" />}
            <Text style={styles.gridItemSabor} numberOfLines={2}>{sabor}</Text>
            <View style={[styles.badge, blocked ? styles.badgeLocked : styles.badgeUnlocked]}>
                {blocked
                    ? <LockIcon color={colors.textMuted} width={12} height={12} />
                    : <UnlockIcon color={colors.primary} width={12} height={12} />}
                <Text style={[styles.badgeText, blocked ? styles.badgeTextLocked : styles.badgeTextUnlocked]}>
                    {blocked ? 'Bloqueado' : 'Desbloqueado'}
                </Text>
            </View>
        </View>
    );
}

export default GlosarioCustomGridItem;