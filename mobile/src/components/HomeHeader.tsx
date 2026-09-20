/**
 * Cabecera de la pantalla de Inicio: garras de Monster, saludo + eslogan
 * y acceso a ajustes.
 */

import { Image, StyleSheet, Text, View } from 'react-native';
import SettingsIcon from '../assets/icons/settings.svg';

const USER_NAME = 'Nicolás';

function HomeHeader() {
  return (
    <View style={styles.container}>
      <Image
        source={require('../assets/images/monster-claws.png')}
        style={styles.logo}
        resizeMode="contain"
      />
      <View style={styles.texts}>
        <Text style={styles.greeting}>Buenas, {USER_NAME}</Text>
        <Text style={styles.slogan}>Sigue controlando tu energía ⚡</Text>
      </View>
      <SettingsIcon color="#FFFFFF" width={24} height={24} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  logo: {
    width: 36,
    height: 44,
  },
  texts: {
    flex: 1,
    marginLeft: 12,
  },
  greeting: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  slogan: {
    color: '#888888',
    fontSize: 13,
    marginTop: 2,
  },
});

export default HomeHeader;
