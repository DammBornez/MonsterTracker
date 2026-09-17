/**
 * Pantalla de inicio de la aplicación
 */

import { StyleSheet, Text, View } from 'react-native';

type Props = {
  title: string;
};

function HomeScreen({ title }: Props) {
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

export default HomeScreen;
