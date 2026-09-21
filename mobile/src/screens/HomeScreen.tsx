/**
 * Pantalla de inicio de la aplicación: cabecera con garras de Monster,
 * saludo + eslogan y acceso a ajustes.
 */

import { Image, Text, View } from 'react-native';
import SettingsIcon from '../assets/icons/settings.svg';
import homeStyles from '../styles';

const USER_NAME = 'Nicolás';

function HomeScreen() {
  return (
    <View style={homeStyles.mainContainer.background}>
      <View style={homeStyles.header.container}>
        <View style={homeStyles.header.header}>
          <Image
            source={require('../assets/images/monster-claws.png')}
            style={homeStyles.header.logo}
            resizeMode="contain"
          />
          <View style={homeStyles.header.texts}>
            <Text style={homeStyles.header.greeting}>Buenas, {USER_NAME}</Text>
            <Text style={homeStyles.header.slogan}>Sigue controlando tu energía ⚡</Text>
          </View>
          <SettingsIcon color="#FFFFFF" width={24} height={24} />
        </View>
      </View>
      <View style={homeStyles.dataDiv.container}>
        {/* Contenido de la sección de datos */}
      </View>
    </View>
  );
}

export default HomeScreen;
