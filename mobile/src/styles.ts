/**
 * Estilos de todo el proyecto, agrupados por pantalla/componente
 * (un StyleSheet.create por parte, bajo un namespace por nombre).
 */

import { StyleSheet } from 'react-native';
import colors from './colors';

const styles = {
  main: StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    centeredContainer: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    divider: {
      width: 1,
      alignSelf: 'stretch',
      backgroundColor: colors.border,
    },
  }),

  progressBar: StyleSheet.create({
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
    overflow: 'hidden',
    alignSelf: 'stretch',
    marginTop: 6,
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
}),

  header: StyleSheet.create({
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


  history: StyleSheet.create({
    container: {
      flex: 1,
      paddingTop: 22,
      backgroundColor: colors.background,
    },
    item: {
      padding: 10,
      fontSize: 18,
      height: 44,
      color: colors.text,
    },
  }),

  CaffSugarData: StyleSheet.create({
    doubleContainer: {
      flexDirection: 'row',
      alignSelf: 'stretch',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginHorizontal: 16,
      paddingHorizontal: 20,
      paddingVertical: 16,
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
    },
    content: {
      flexDirection: 'column',
      alignItems: 'flex-start',
    },
    infoText: {
      color: colors.textMuted,
      fontSize: 14,
      paddingVertical: 4,
    },
    primaryValue_S: {
      color: colors.primary,
      fontSize: 30,
      fontWeight: '700',
    },
    primaryValue_A: {
      color: colors.secondary,
      fontSize: 30,
      fontWeight: '700',
    },
    SecondaryValue: {
      color: colors.text,
      fontSize: 13,
      fontWeight: '400',
    }
  }),
};

export default styles;