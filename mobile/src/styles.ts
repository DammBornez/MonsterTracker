/**
 * Estilos de todo el proyecto, agrupados por pantalla/componente
 * (un StyleSheet.create por parte, bajo un namespace por nombre).
 */

import { StyleSheet } from 'react-native';
import colors from './colors';

const styles = {
  mainContainer: StyleSheet.create({
    background: {
      flex: 1,
      backgroundColor: colors.background,
    },
  }),

  header: StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    logo: {
      width: 36,
      height: 44,
    },
    texts: {
      flex: 1,
      marginLeft: 12,
    },
    greeting: {
      color: colors.text,
      fontSize: 18,
      fontWeight: '700',
    },
    slogan: {
      color: colors.textMuted,
      fontSize: 13,
      marginTop: 2,
    },
  }),
  dataDiv: StyleSheet.create({
    container: {
      backgroundColor: 'green',
      borderRadius: 5,
      width: '90%',
    }
  }),
};

export default styles;