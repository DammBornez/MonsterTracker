/**
 * Pantalla placeholder genérica: fondo negro + nombre de la vista.
 * Se usa temporalmente para las 4 vistas del navbar hasta que cada una
 * tenga su implementación real.
 */

import { StyleSheet, Text, View } from 'react-native';

type Props = {
  title: string;
};

function PlaceholderScreen({ title }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000000',
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default PlaceholderScreen;
