/**
 * Pantalla de inicio de la aplicación
 */

import { Text, View, ToastAndroid, Dimensions, FlatList, Pressable } from 'react-native';
import ScreenHeader from '../components/ScreenHeader';
import EnergyIcon from '../assets/icons/energy.svg';
import SugarIcon from '../assets/icons/sugar.svg';
import ChartColumnIcon from '../assets/icons/chart-column.svg';
import ChevronRightIcon from '../assets/icons/chevron-right.svg';
import homeStyles from '../styles';
import ProgressBar from '../components/ProgressBar';
import ConsumoCustomRow from '../components/ConsumoCustomRow';
import colors from '../colors';
import { useEffect, useState } from 'react';
import { CAFEINA_MAX_MG_DIA, AZUCAR_MAX_G_DIA } from '../config/config';
import { getResumenConsumoHoy, getConsumoPorFecha, getUltimosConsumos, UltimosConsumos, deleteConsumoLocal } from '../database/consumoRepository';
import { ContributionGraph } from "react-native-chart-kit/v2";
import { useStackNavigation } from '../navigation/StackNavigation';
import EditarConsumoModal, { ConsumoEditable } from '../components/EditarConsumoModal';

const USER_NAME = 'Nicolás';

const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

// Mapa de calor por cuatrimestres fijos (ene-abr, may-ago, sep-dic):
// el rango no avanza mes a mes, solo salta al siguiente bloque cuando acaba el último mes.
const MESES_POR_BLOQUE = 4;

const now = new Date();
const mesInicioBloque = Math.floor(now.getMonth() / MESES_POR_BLOQUE) * MESES_POR_BLOQUE;
const inicioMesActual = new Date(now.getFullYear(), mesInicioBloque, 1);
const ultimoDiaMes = new Date(now.getFullYear(), mesInicioBloque + MESES_POR_BLOQUE, 0);
const finRangoExclusivo = new Date(now.getFullYear(), mesInicioBloque + MESES_POR_BLOQUE, 1);
const numDiasRango = Math.round((ultimoDiaMes.getTime() - inicioMesActual.getTime()) / (24 * 60 * 60 * 1000)) + 1;

function HomeScreen() {
  const [cafeinaHoy, setCafeinaHoy] = useState(0);
  const [azucarHoy, setAzucarHoy] = useState(0);
  const [consumoPorFecha, setConsumoPorFecha] = useState<{date: string; count: number}[]>([]);
  const [ultimosConsumos, setUltimosConsumos] = useState<UltimosConsumos[]>([]);
  const [consumoEditando, setConsumoEditando] = useState<ConsumoEditable | null>(null);
  const { push, datosVersion } = useStackNavigation();

  // datosVersion cambia al editar/borrar un consumo desde su vista de detalle
  useEffect(() => {
    cargarDatos();
  }, [datosVersion]);

  function cargarDatos() {
    cargarResumen();
    cargarConsumoPorFecha();
    cargarUltimosConsumos();
  }

  // Al borrar una entrada cambian también el resumen del día y el mapa, no solo la lista
  async function eliminarConsumo(idConsumo: number) {
    try {
      await deleteConsumoLocal(idConsumo);
      cargarDatos();
    } catch {
      ToastAndroid.show('Error al eliminar la entrada', ToastAndroid.LONG);
    }
  }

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
      <ScreenHeader
        title={`Buenas, ${USER_NAME}`}
        subtitle="Sigue controlando tu energía ⚡"
        showSettings
      />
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
      {/* El mapa de calor es la entrada a las estadísticas generales (todas las bebidas) */}
      <Pressable
        style={homeStyles.main.chartContainer}
        onPress={() => push({ name: 'estadisticas' })}
        accessibilityRole="button"
        accessibilityLabel="Mapa de calor de consumos. Ver estadísticas">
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
        <View style={homeStyles.main.chartFooter}>
          <ChartColumnIcon color={colors.primary} width={16} height={16} />
          <Text style={homeStyles.main.chartFooterText}>Ver estadísticas</Text>
          <ChevronRightIcon color={colors.textMuted} width={16} height={16} />
        </View>
      </Pressable>
      <View style={{flex: 1}}>
        <FlatList
          data={ultimosConsumos}
          keyExtractor={item => item.id.toString()}
          removeClippedSubviews={false} // ver nota en GlossaryScreen.tsx (cierre en release con Fabric)
          renderItem={({item}) => (
            <ConsumoCustomRow
              sabor={item.sabor ?? 'Desconocido'}
              fecha={new Date(item.fechaConsumo).toLocaleString()}
              imagen={item.imagen}
              cafeinaMg={item.cafeina ?? 0}
              azucarG={item.azucar ?? 0}
              onPress={() => push({ name: 'detalleConsumo', idConsumo: item.id })}
              onEdit={() => setConsumoEditando(item)}
              onDelete={() => eliminarConsumo(item.id)}
            />
          )}
        />
      </View>
      <EditarConsumoModal
        consumo={consumoEditando}
        onClose={() => setConsumoEditando(null)}
        onGuardado={() => { setConsumoEditando(null); cargarDatos(); }}
      />
    </View>
  );
}

export default HomeScreen;
