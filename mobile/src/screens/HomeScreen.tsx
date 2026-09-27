/**
 * Pantalla de inicio de la aplicación
 */

import { Image, Text, View, ToastAndroid } from 'react-native';
import SettingsIcon from '../assets/icons/settings.svg';
import homeStyles from '../styles';
import ProgressBar from '../components/ProgressBar';
import colors from '../colors';
import { useEffect, useState } from 'react';
import { CAFEINA_MAX_MG_DIA, AZUCAR_MAX_G_DIA } from '../config/config';
import { getResumenConsumoHoy } from '../database/consumoRepository';

const USER_NAME = 'Nicolás';

function HomeScreen() {
  const [cafeinaHoy, setCafeinaHoy] = useState(0);
  const [azucarHoy, setAzucarHoy] = useState(0);

  useEffect(() => {
    cargarResumen();
  }, []);

  async function cargarResumen() {
    try {
      const resumen = await getResumenConsumoHoy();
      setCafeinaHoy(resumen.cafeinaMg);
      setAzucarHoy(resumen.azucarG);
    } catch {
      ToastAndroid.show('Error al cargar el resumen del día', ToastAndroid.LONG);
    }
  }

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
            <Text style={homeStyles.CaffSugarData.primaryValue_S}>{cafeinaHoy} mg</Text>
            <Text style={homeStyles.CaffSugarData.SecondaryValue}>de {CAFEINA_MAX_MG_DIA} mg</Text>
            <ProgressBar value={cafeinaHoy} max={CAFEINA_MAX_MG_DIA} color={colors.primary} />
            <Text style={[homeStyles.CaffSugarData.SecondaryValue, {color: colors.primary}]}>{Math.round((cafeinaHoy / CAFEINA_MAX_MG_DIA) * 100)}%</Text>
          </View>
          <View style={homeStyles.main.divider} />
          <View style={homeStyles.CaffSugarData.content}>
            <Text style={homeStyles.CaffSugarData.infoText}>🍬 Azúcar hoy</Text>
            <Text style={homeStyles.CaffSugarData.primaryValue_A}>{azucarHoy} g</Text>
            <Text style={homeStyles.CaffSugarData.SecondaryValue}>de {AZUCAR_MAX_G_DIA} g</Text>
            <ProgressBar value={azucarHoy} max={AZUCAR_MAX_G_DIA} color={colors.secondary} />
            <Text style={[homeStyles.CaffSugarData.SecondaryValue, {color: colors.secondary}]}>{Math.round((azucarHoy / AZUCAR_MAX_G_DIA) * 100)}%</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

export default HomeScreen;
