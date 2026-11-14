/**
 * Monster Tracker
 * Navbar inferior con las 4 vistas raíz (Inicio, Escáner, Historial, Glosario)
 * + una pila de vistas de detalle encima (ver src/navigation/routes.ts).
 * Con alguna vista de detalle abierta se oculta el navbar; el botón/gesto
 * atrás de Android desapila igual que la flecha de la cabecera.
 *
 * @format
 */

import { useEffect, useState } from 'react';
import { BackHandler, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import BottomNavBar from './src/navigation/BottomNavBar';
import { TABS, TabKey } from './src/navigation/tabs';
import { Route, pushRoute } from './src/navigation/routes';
import { StackNavigationContext } from './src/navigation/StackNavigation';
import PlaceholderScreen from './src/screens/PlaceholderScreen';
import HomeScreen from './src/screens/HomeScreen';
import ScannerScreen from './src/screens/ScannerScreen';
import HistoryScreen from './src/screens/HistoryScreen'
import GlossaryScreen from './src/screens/GlossaryScreen'
import NutrientScreen from './src/screens/NutrientScreen';
import HeatmapScreen from './src/screens/HeatmapScreen';
import DayDetailScreen from './src/screens/DayDetailScreen';
import ConsumoDetailScreen from './src/screens/ConsumoDetailScreen';
import ProductDetailScreen from './src/screens/ProductDetailScreen';
import StatsScreen from './src/screens/StatsScreen';

function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('inicio');
  const [stack, setStack] = useState<Route[]>([]);
  const activeLabel = TABS.find(tab => tab.key === activeTab)?.label ?? '';
  const currentRoute = stack.length > 0 ? stack[stack.length - 1] : null;

  const navigation = {
    push: (route: Route) => setStack(prev => pushRoute(prev, route)),
    goBack: () => setStack(prev => prev.slice(0, -1)),
    goToTab: (tab: TabKey) => selectTab(tab),
  };

  // Atrás de Android: desapila; sin vistas de detalle, comportamiento por defecto
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length === 0) {
        return false;
      }
      setStack(prev => prev.slice(0, -1));
      return true;
    });
    return () => sub.remove();
  }, [stack.length]);

  function selectTab(tab: TabKey) {
    setStack([]);
    setActiveTab(tab);
  }

  function renderActiveScreen() {
    if (activeTab === 'inicio') {
      return <HomeScreen  />;
    }
    else if (activeTab === 'escaner') {
      return <ScannerScreen />;
    }
    else if (activeTab === 'historial') {
      return <HistoryScreen />;
    }
    else if (activeTab === 'glosario') {
      return <GlossaryScreen />;
    }
    return <PlaceholderScreen title={activeLabel} />;
  }

  function renderRoute(route: Route) {
    switch (route.name) {
      case 'nutriente':
        return <NutrientScreen tipo={route.tipo} />;
      case 'mapaCalor':
        return <HeatmapScreen />;
      case 'detalleDia':
        return <DayDetailScreen fecha={route.fecha} />;
      case 'detalleConsumo':
        return <ConsumoDetailScreen idConsumo={route.idConsumo} idMonster={route.idMonster} />;
      case 'fichaProducto':
        return <ProductDetailScreen idMonster={route.idMonster} />;
      case 'estadisticas':
        return <StatsScreen idMonster={route.idMonster} />;
    }
  }

  return (
    <StackNavigationContext.Provider value={navigation}>
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" />
        <SafeAreaView
          style={styles.container}
          edges={currentRoute ? ['top', 'left', 'right', 'bottom'] : ['top', 'left', 'right']}>
          {/* La vista del tab sigue montada debajo para no perder su estado (filtros, scroll) */}
          <View style={[styles.container, currentRoute && styles.hidden]}>
            {renderActiveScreen()}
          </View>
          {currentRoute && renderRoute(currentRoute)}
        </SafeAreaView>
        {!currentRoute && (
          <SafeAreaView style={styles.navBarSafeArea} edges={['bottom', 'left', 'right']}>
            <BottomNavBar activeTab={activeTab} onSelectTab={selectTab} />
          </SafeAreaView>
        )}
      </SafeAreaProvider>
    </StackNavigationContext.Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  hidden: {
    display: 'none',
  },
  navBarSafeArea: {
    backgroundColor: '#111111',
  },
});

export default App;
