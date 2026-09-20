/**
 * Pantalla de inicio de la aplicación
 */

import { StyleSheet, View } from 'react-native';
import HomeHeader from '../components/HomeHeader';

function HomeScreen() {
  return (
    <View style={styles.container}>
      <HomeHeader />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
});

export default HomeScreen;
