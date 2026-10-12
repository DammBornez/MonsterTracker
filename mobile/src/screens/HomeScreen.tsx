/**
 * Pantalla de inicio de la aplicación
 */

import { Image, Text, View, ToastAndroid, Dimensions, FlatList } from 'react-native';
import SettingsIcon from '../assets/icons/settings.svg';
import EnergyIcon from '../assets/icons/energy.svg';
import SugarIcon from '../assets/icons/sugar.svg';
import homeStyles from '../styles';
import ProgressBar from '../components/ProgressBar';
import ConsumoCustomRow from '../components/ConsumoCustomRow';
import colors from '../colors';
import { useEffect, useState } from 'react';
import { CAFEINA_MAX_MG_DIA, AZUCAR_MAX_G_DIA } from '../config/config';
import { getResumenConsumoHoy, getConsumoPorFecha, getUltimosConsumos, UltimosConsumos } from '../database/consumoRepository';
import { ContributionGraph } from "react-native-chart-kit/v2";

const USER_NAME = 'Nicolás';

const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

const now = new Date();
const hoy = now.getDate();
const inicioMesActual = new Date(now.getFullYear(), now.getMonth(), 1);
inicioMesActual.setHours(0, 0, 0, 0);
const ultimoDiaMes = new Date(now.getFullYear(), now.getMonth() + 4, 0);
ultimoDiaMes.setHours(0, 0, 0, 0);
const finRangoExclusivo = new Date(now.getFullYear(), now.getMonth() + 4, 1);
finRangoExclusivo.setHours(0, 0, 0, 0);
const numDiasRango = Math.round((ultimoDiaMes.getTime() - inicioMesActual.getTime()) / (24 * 60 * 60 * 1000)) + 1;

function HomeScreen() {
  const [cafeinaHoy, setCafeinaHoy] = useState(0);
  const [azucarHoy, setAzucarHoy] = useState(0);
  const [consumoPorFecha, setConsumoPorFecha] = useState<{date: string; count: number}[]>([]);
  const [ultimosConsumos, setUltimosConsumos] = useState<UltimosConsumos[]>([]);

  useEffect(() => {
    cargarResumen();
    cargarConsumoPorFecha();
    cargarUltimosConsumos();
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

  async function cargarConsumoPorFecha() {
    try {
      const consumosPorFecha = await getConsumoPorFecha(inicioMesActual.toISOString(), finRangoExclusivo.toISOString());
      setConsumoPorFecha(consumosPorFecha);
    } catch{
      ToastAndroid.show('Error al cargar el consumo por fecha', ToastAndroid.LONG);
    }
  }

  async function cargarUltimosConsumos() {
    try{
      const ultimosConsumos = await getUltimosConsumos();
      setUltimosConsumos(ultimosConsumos);
    } catch {
      ToastAndroid.show('Error al cargar los últimos consumos', ToastAndroid.LONG);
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
            <View style={homeStyles.CaffSugarData.infoLabelRow}>
              <EnergyIcon color={colors.primary} width={14} height={14} />
              <Text style={homeStyles.CaffSugarData.infoText}>Cafeína hoy</Text>
            </View>
            <Text style={homeStyles.CaffSugarData.primaryValue}>{cafeinaHoy} <Text style={homeStyles.CaffSugarData.unit_S}>mg</Text></Text>
            <Text style={homeStyles.CaffSugarData.SecondaryValue}>de {CAFEINA_MAX_MG_DIA} mg</Text>
            <ProgressBar value={cafeinaHoy} max={CAFEINA_MAX_MG_DIA} color={colors.primary} />
            <Text style={[homeStyles.CaffSugarData.percentage, {color: colors.primary}]}>{Math.round((cafeinaHoy / CAFEINA_MAX_MG_DIA) * 100)}%</Text>
          </View>
          <View style={homeStyles.main.divider} />
          <View style={homeStyles.CaffSugarData.content}>
            <View style={homeStyles.CaffSugarData.infoLabelRow}>
              <SugarIcon color={colors.secondary} width={14} height={14} />
              <Text style={homeStyles.CaffSugarData.infoText}>Azúcar hoy</Text>
            </View>
            <Text style={homeStyles.CaffSugarData.primaryValue}>{azucarHoy} <Text style={homeStyles.CaffSugarData.unit_A}>g</Text></Text>
            <Text style={homeStyles.CaffSugarData.SecondaryValue}>de {AZUCAR_MAX_G_DIA} g</Text>
            <ProgressBar value={azucarHoy} max={AZUCAR_MAX_G_DIA} color={colors.secondary} />
            <Text style={[homeStyles.CaffSugarData.percentage, {color: colors.secondary}]}>{Math.round((azucarHoy / AZUCAR_MAX_G_DIA) * 100)}%</Text>
          </View>
        </View>
      </View>
      <View style={homeStyles.main.chartContainer}>
        <ContributionGraph
          values={consumoPorFecha}
          endDate={ultimoDiaMes.toDateString()}
          theme={'dark'}
          preset={{ background: colors.surface }}
          numDays={numDiasRango}
          width={windowWidth - 56}
          height={180}
          weekStartsOn={1}
          cellSize={15}
          gutterSize={6}
          showWeekdayLabels={false}
          colors={Object.values(colors.heatmap)}
        />
      </View>
      <View style={{flex: 1}}>
        <FlatList
          data={ultimosConsumos}
          keyExtractor={item => item.id.toString()}
          renderItem={({item}) => (
            <ConsumoCustomRow
              sabor={item.sabor ?? 'Desconocido'}
              fecha={new Date(item.fechaConsumo).toLocaleString()}
              imagen={item.imagen}
              cafeinaMg={item.cafeina ?? 0}
              azucarG={item.azucar ?? 0}
            />
          )}
        />
      </View>
    </View>
  );
}

export default HomeScreen;
