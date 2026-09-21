/**
 * Pantalla de inicio de la aplicación: cabecera con garras de Monster,
 * saludo + eslogan y acceso a ajustes.
 */

import { Image, Text, View } from 'react-native';
import SettingsIcon from '../assets/icons/settings.svg';
import homeStyles from '../styles';
import ProgressBar from '../components/ProgressBar';
import colors from '../colors';

const USER_NAME = 'Nicolás';

function HomeScreen() {
  return (
    <View style={homeStyles.main.container}>
      <View>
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
      <View style={homeStyles.main.centeredContainer}>
        <View style={homeStyles.CaffSugarData.doubleContainer}>
          <View style={homeStyles.CaffSugarData.content}>
            <Text style={homeStyles.CaffSugarData.infoText}>⚡ Cafeína hoy</Text>
            <Text style={homeStyles.CaffSugarData.primaryValue_S}>320 mg</Text>
            <Text style={homeStyles.CaffSugarData.SecondaryValue}>de 400 mg</Text>
            <ProgressBar value={320} max={400} color={colors.primary} />
            <Text style={[homeStyles.CaffSugarData.SecondaryValue, {color: colors.primary}]}>80%</Text>
          </View>
          <View style={homeStyles.main.divider} />
          <View style={homeStyles.CaffSugarData.content}>
            <Text style={homeStyles.CaffSugarData.infoText}>🍬 Azúcar hoy</Text>
            <Text style={homeStyles.CaffSugarData.primaryValue_A}>54 g</Text>
            <Text style={homeStyles.CaffSugarData.SecondaryValue}>de 90 g</Text>
            <ProgressBar value={54} max={90} color={colors.secondary} />
            <Text style={[homeStyles.CaffSugarData.SecondaryValue, {color: colors.secondary}]}>60%</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

export default HomeScreen;
