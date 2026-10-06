/**
 * Monster Tracker
 * Navbar inferior con las 4 vistas de la Alfa: Inicio, Escáner, Historial
 * y Glosario. Cada vista es un placeholder (fondo negro + nombre) hasta
 * que se implemente su contenido real.
 *
 * @format
 */

import { useState } from 'react';
import { StatusBar, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import BottomNavBar from './src/navigation/BottomNavBar';
import { TABS, TabKey } from './src/navigation/tabs';
import PlaceholderScreen from './src/screens/PlaceholderScreen';
import HomeScreen from './src/screens/HomeScreen';
import ScannerScreen from './src/screens/ScannerScreen';
import HistoryScreen from './src/screens/HistoryScreen'
import GlossaryScreen from './src/screens/GlossaryScreen'

function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('inicio');
  const activeLabel = TABS.find(tab => tab.key === activeTab)?.label ?? '';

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

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        {renderActiveScreen()}
      </SafeAreaView>
      <SafeAreaView style={styles.navBarSafeArea} edges={['bottom', 'left', 'right']}>
        <BottomNavBar activeTab={activeTab} onSelectTab={setActiveTab} />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  navBarSafeArea: {
    backgroundColor: '#111111',
  },
});

export default App;
