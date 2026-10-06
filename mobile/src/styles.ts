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
    chartContainer: {
      alignItems: 'center',
      margin: 16,
      padding: 12,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: 24,
      backgroundColor: colors.surface,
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

  glossary: StyleSheet.create({
    gridItemContainer: {
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 12,
      margin: 8,
      borderRadius: 16,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
      backgroundColor: colors.surface,
    },
    gridItemImagen: {
      flex: 1,
      width: 64,
      height: 64,
      borderRadius: 8,
      backgroundColor: colors.background,
    },
    gridItemSabor: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '700',
      marginTop: 6,
    },
    badge: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'stretch',        // ocupa el ancho de la tarjeta
      gap: 6,                      // separa icono y texto
      marginTop: 10,
      paddingVertical: 6,
      borderRadius: 999,           // píldora
    },
    badgeUnlocked: {
      backgroundColor: 'rgba(120, 232, 72, 0.12)',   // colors.primary al 12%
    },
    badgeLocked: {
      backgroundColor: 'rgba(255, 255, 255, 0.06)',  // gris translúcido
    },
    badgeText: {
      fontSize: 12,
      fontWeight: '600',
    },
    badgeTextUnlocked: { color: colors.primary },
    badgeTextLocked: { color: colors.textMuted },
    gridContent: {
      paddingHorizontal: 12,
      paddingBottom: 24,
    },
    gridRow: {
      gap: 8,
      marginBottom: 8,
    },
  }),

  scanner: StyleSheet.create({
    manualEntryButton: {
      position: 'absolute',
      bottom: 32,
      alignSelf: 'center',
      backgroundColor: 'rgba(14, 20, 22, 0.85)',
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: 24,
      paddingHorizontal: 20,
      paddingVertical: 12,
    },
    manualEntryButtonText: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '600',
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalCard: {
      width: '85%',
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
      padding: 20,
    },
    modalTitle: {
      color: colors.text,
      fontSize: 18,
      fontWeight: '700',
      marginBottom: 16,
    },
    input: {
      backgroundColor: colors.background,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: 8,
      paddingHorizontal: 14,
      paddingVertical: 10,
      fontSize: 18,
      color: colors.text,
      letterSpacing: 2,
    },
    modalActions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      marginTop: 20,
      gap: 12,
    },
    cancelButton: {
      paddingHorizontal: 16,
      paddingVertical: 10,
    },
    cancelButtonText: {
      color: colors.textMuted,
      fontSize: 15,
      fontWeight: '600',
    },
    submitButton: {
      backgroundColor: colors.primary,
      borderRadius: 8,
      paddingHorizontal: 20,
      paddingVertical: 10,
    },
    submitButtonText: {
      color: colors.background,
      fontSize: 15,
      fontWeight: '700',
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
    infoLabelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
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

  consumoCustomRow: StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: 16,
      marginVertical: 6,
      padding: 12,
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
    },
    imagen: {
      width: 48,
      height: 48,
      borderRadius: 8,
      backgroundColor: colors.background,
    },
    info: {
      flex: 1,
      marginLeft: 12,
    },
    sabor: {
      color: colors.text,
      fontSize: 16,
      fontWeight: '700',
    },
    fecha: {
      color: colors.textMuted,
      fontSize: 13,
      marginTop: 2,
    },
    stats: {
      flexDirection: 'row',
      marginRight: 8,
    },
    statBlock: {
      flexDirection: 'row',
      alignItems: 'center',
      marginLeft: 14,
    },
    statIcon: {
      fontSize: 16,
      marginRight: 4,
    },
    statValue: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '700',
    },
    statLabel: {
      color: colors.textMuted,
      fontSize: 11,
    },
    chevron: {
      color: colors.textMuted,
      fontSize: 20,
      marginLeft: 6,
    },
  }),
};

export default styles;