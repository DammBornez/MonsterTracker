import { Image, Text, View } from 'react-native';
import SettingsIcon from '../assets/icons/settings.svg';
import sharedStyles from '../styles';

const styles = sharedStyles.header;

type Props = {
    title: string,
    subtitle: string,
    showSettings?: boolean,
}

function ScreenHeader({ title, subtitle, showSettings = false }: Props) {
    return (
        <View style={styles.header}>
            <Image
                source={require('../assets/images/monster-claws.png')}
                style={styles.logo}
                resizeMode="contain"
            />
            <View style={styles.texts}>
                <Text style={styles.greeting}>{title}</Text>
                <Text style={styles.slogan}>{subtitle}</Text>
            </View>
            {showSettings && <SettingsIcon color="#FFFFFF" width={24} height={24} />}
        </View>
    );
}

export default ScreenHeader;
