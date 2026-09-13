/**
 * Navbar inferior con las 4 vistas de la app.
 * Navegación por estado local (ver App.tsx) — sin react-navigation todavía;
 * se puede migrar más adelante si hace falta stack/deep linking real.
 */

import { Pressable, StyleSheet, Text, View } from 'react-native';
import { TABS, TabKey } from './tabs';

type Props = {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
};

function BottomNavBar({ activeTab, onSelectTab }: Props) {
  return (
    <View style={styles.container}>
      {TABS.map(tab => {
        const isActive = tab.key === activeTab;
        return (
          <Pressable
            key={tab.key}
            style={styles.tab}
            onPress={() => onSelectTab(tab.key)}
            android_ripple={{ color: '#333333' }}>
            <Text style={[styles.icon, isActive && styles.iconActive]}>
              {tab.icon}
            </Text>
            <Text style={[styles.label, isActive && styles.labelActive]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#111111',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#333333',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  icon: {
    fontSize: 22,
    opacity: 0.6,
  },
  iconActive: {
    opacity: 1,
  },
  label: {
    marginTop: 2,
    fontSize: 11,
    color: '#888888',
  },
  labelActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

export default BottomNavBar;
