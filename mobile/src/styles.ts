/**
 * Estilos de todo el proyecto, agrupados por pantalla/componente
 * (un StyleSheet.create por parte, bajo un namespace por nombre).
 */

import { Dimensions, StyleSheet } from 'react-native';
import colors from './colors';

// Glosario: 3 columnas de ancho fijo (ancho pantalla - margen lateral 2*20 - 2 huecos de 14)
const GLOSSARY_SIDE_MARGIN = 20;
const GLOSSARY_GAP = 14;
const GLOSSARY_ITEM_WIDTH = (Dimensions.get('window').width - GLOSSARY_SIDE_MARGIN * 2 - GLOSSARY_GAP * 2) / 3;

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
      marginHorizontal: 12,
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
    // "Ver estadísticas ›" bajo el mapa de calor: indica que la tarjeta se puede pulsar
    chartFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'stretch',
      gap: 8,
      marginTop: 4,
      paddingTop: 10,
      paddingHorizontal: 4,
      borderTopColor: colors.border,
      borderTopWidth: StyleSheet.hairlineWidth,
    },
    chartFooterText: {
      flex: 1,
      color: colors.text,
      fontSize: 14,
      fontWeight: '600',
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

  // Cabecera de las vistas de detalle (DetailHeader)
  detailHeader: StyleSheet.create({
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 4,
      paddingVertical: 4,
    },
    iconButton: {
      width: 48,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      flex: 1,
      textAlign: 'center',
      color: colors.text,
      fontSize: 18,
      fontWeight: '700',
    },
  }),

  // Ficha de producto (ProductDetailScreen)
  productDetail: StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      paddingBottom: 24,
    },
    heroWatermark: {
      position: 'absolute',
      top: 24,
      right: -20,
      width: 200,
      height: 200,
      opacity: 0.08,
    },
    hero: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingBottom: 20,
    },
    heroImagen: {
      width: 110,
      height: 190,
    },
    heroTexts: {
      flex: 1,
      marginLeft: 16,
    },
    categoriaPill: {
      alignSelf: 'flex-start',
      paddingHorizontal: 10,
      paddingVertical: 3,
      borderRadius: 999,
      backgroundColor: colors.primary,
      marginBottom: 8,
    },
    categoriaPillText: {
      color: colors.background,
      fontSize: 13,
      fontWeight: '700',
    },
    heroMarca: {
      color: colors.text,
      fontSize: 26,
      fontWeight: '800',
    },
    heroSabor: {
      color: colors.primary,
      fontSize: 22,
      fontWeight: '800',
    },
    heroSubtitulo: {
      color: colors.textMuted,
      fontSize: 14,
      marginTop: 6,
    },
    chips: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      marginTop: 12,
    },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 999,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
      backgroundColor: colors.surface,
    },
    chipText: {
      color: colors.text,
      fontSize: 12,
    },
    chipTextMuted: {
      color: colors.textMuted,
    },
    card: {
      marginHorizontal: 16,
      marginBottom: 12,
      padding: 16,
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    cardTitle: {
      flex: 1,
      color: colors.text,
      fontSize: 17,
      fontWeight: '700',
    },
    cardHeaderNote: {
      color: colors.textMuted,
      fontSize: 13,
    },
    cardHeaderDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
      marginVertical: 12,
    },
    cardBodyText: {
      color: colors.textMuted,
      fontSize: 14,
      lineHeight: 20,
      marginTop: 8,
      marginLeft: 32,   // alineado con el título (icono 22 + gap 10)
    },
    chevronAbierto: {
      transform: [{ rotate: '180deg' }],
    },
    statsCard: {
      flexDirection: 'row',
      paddingHorizontal: 8,
    },
    stat: {
      flex: 1,
      flexBasis: 0,
      minWidth: 0,
      paddingHorizontal: 8,
    },
    statDivider: {
      width: StyleSheet.hairlineWidth,
      alignSelf: 'stretch',
      backgroundColor: colors.border,
    },
    statLabelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    statLabel: {
      color: colors.text,
      fontSize: 14,
    },
    statValor: {
      color: colors.text,
      fontSize: 26,
      fontWeight: '700',
      marginTop: 6,
    },
    statUnidad: {
      fontSize: 16,
      fontWeight: '700',
    },
    statNota: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 4,
    },
    nutriRow: {
      flexDirection: 'row',
    },
    nutriCol: {
      flex: 1,
      flexBasis: 0,
      minWidth: 0,
      paddingHorizontal: 6,
    },
    nutriDivider: {
      width: StyleSheet.hairlineWidth,
      alignSelf: 'stretch',
      backgroundColor: colors.border,
    },
    nutriLabel: {
      color: colors.textMuted,
      fontSize: 13,
    },
    nutriValor: {
      color: colors.text,
      fontSize: 17,
      fontWeight: '700',
      marginTop: 6,
    },
    nutriUnidad: {
      fontSize: 13,
      fontWeight: '400',
    },
    nutriNota: {
      color: colors.textMuted,
      fontSize: 11,
      marginTop: 4,
    },
    extraRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginLeft: 32,
      paddingVertical: 6,
      borderBottomColor: colors.border,
      borderBottomWidth: StyleSheet.hairlineWidth,
    },
    extraLabel: {
      color: colors.textMuted,
      fontSize: 14,
    },
    extraValor: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '600',
    },
    featuresRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 8,
      marginTop: 16,
    },
    feature: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    featureIcon: {
      width: 34,
      height: 34,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 17,
      backgroundColor: 'rgba(120, 232, 72, 0.12)',   // colors.primary al 12%
    },
    featureText: {
      flex: 1,
      color: colors.text,
      fontSize: 12,
    },
    lineaCard: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
    },
    lineaLogo: {
      width: 40,
      height: 48,
    },
    lineaTexts: {
      flex: 1,
      marginLeft: 12,
    },
    lineaNombre: {
      color: colors.text,
      fontSize: 15,
      fontWeight: '600',
    },
    lineaLabel: {
      color: colors.textMuted,
      fontSize: 13,
      marginTop: 2,
    },
    lineaButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      minHeight: 40,
      paddingHorizontal: 12,
      borderRadius: 999,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
    },
    lineaButtonText: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '600',
    },
    footer: {
      paddingHorizontal: 16,
      paddingTop: 8,
      paddingBottom: 12,
      backgroundColor: colors.background,
    },
    addButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      minHeight: 56,
      borderRadius: 18,
      backgroundColor: colors.primary,
    },
    addButtonText: {
      color: colors.background,
      fontSize: 18,
      fontWeight: '800',
    },
  }),

  // Chips de filtro reutilizables (glosario, historial, estadísticas) + icono de calendario opcional
  filterChips: StyleSheet.create({
    fila: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    scroll: {
      flex: 1,
    },
    // Botón redondo del calendario, a la derecha de los chips (mismo alto que un chip)
    calendario: {
      width: 38,
      height: 38,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 999,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
      backgroundColor: colors.surface,
    },
    calendarioActivo: {
      borderColor: colors.primary,
      borderWidth: 1,
    },
    textoCalendario: {
      color: colors.primary,
      fontSize: 13,
      fontWeight: '600',
      marginTop: -10,
      marginBottom: 12,
    },
    content: {
      paddingVertical: 18,
      gap: 8,
    },
    chip: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 999,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
      backgroundColor: colors.surface,
    },
    chipActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    chipText: {
      color: colors.text,
      fontSize: 14,
    },
    chipTextActive: {
      color: colors.background,
      fontWeight: '700',
    },
  }),

  history: StyleSheet.create({
    container: {
      flex: 1,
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
      width: GLOSSARY_ITEM_WIDTH,
      padding: 8,
      borderRadius: 16,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
      backgroundColor: colors.surface,
    },
    gridItemImagen: {
      width: 96,
      height: 96,
      borderRadius: 8,
      backgroundColor: colors.background,
    },
    gridItemSabor: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '700',
      marginTop: 6,
      textAlign: 'center',
    },
    // Reserva el alto de nombre a 2 líneas + categoría, así las tarjetas miden lo
    // mismo y la categoría queda pegada al nombre aunque este ocupe 1 sola línea.
    gridItemTexts: {
      alignSelf: 'stretch',
      alignItems: 'center',
      justifyContent: 'flex-start',
      minHeight: 52,
    },
    gridItemCategoria: {
      color: colors.textMuted,
      fontSize: 11,
      marginTop: 1,
      textAlign: 'center',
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
    collectionCard: {
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: GLOSSARY_SIDE_MARGIN,
      marginTop: 16,
      paddingVertical: 14,
      paddingHorizontal: 16,
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
    },
    collectionLogo: {
      width: 40,
      height: 48,
    },
    collectionCount: {
      marginLeft: 14,
    },
    collectionLabel: {
      color: colors.textMuted,
      fontSize: 14,
    },
    collectionUnlocked: {
      color: colors.primary,
      fontSize: 28,
      fontWeight: '700',
    },
    collectionTotal: {
      color: colors.textMuted,
      fontSize: 22,
      fontWeight: '400',
    },
    collectionDivider: {
      width: 1,
      alignSelf: 'stretch',
      marginHorizontal: 14,
      backgroundColor: colors.border,
    },
    collectionProgress: {
      flex: 1,
    },
    collectionProgressRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 6,
    },
    collectionBar: {
      flex: 1,
      marginRight: 10,
    },
    collectionPercent: {
      color: colors.text,
      fontSize: 15,
      fontWeight: '600',
    },
    gridContent: {
      paddingHorizontal: GLOSSARY_SIDE_MARGIN,
      paddingBottom: 24,
    },
    gridRow: {
      gap: GLOSSARY_GAP,
      marginBottom: GLOSSARY_GAP,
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
  }),

  // Ventanas flotantes (Modal) — compartido por todas las pantallas para que tengan el mismo aspecto.
  // Diseño de referencia: "Editar consumo de Monster Energy" (Dashboard app monster tracker).
  modal: StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    card: {
      width: '90%',
      maxHeight: '90%',
      backgroundColor: colors.surface,
      borderRadius: 24,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
      padding: 20,
    },
    // Título simple (sin icono ni subtítulo)
    title: {
      color: colors.text,
      fontSize: 18,
      fontWeight: '700',
      marginBottom: 16,
    },
    // Cabecera completa: icono + título/subtítulo + botón de cerrar
    header: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 20,
    },
    headerIcon: {
      marginRight: 14,
      marginTop: 2,
    },
    headerTexts: {
      flex: 1,
    },
    headerTitle: {
      color: colors.text,
      fontSize: 20,
      fontWeight: '700',
    },
    headerSubtitle: {
      color: colors.textMuted,
      fontSize: 14,
      marginTop: 4,
    },
    input: {
      backgroundColor: colors.background,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 18,
      color: colors.text,
      letterSpacing: 2,
    },
    // Botones a lo ancho: Cancelar con borde, acción principal en verde
    actions: {
      flexDirection: 'row',
      marginTop: 24,
      gap: 12,
    },
    cancelButton: {
      flex: 1,
      height: 50,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 14,
      borderColor: colors.border,
      borderWidth: 1,
    },
    cancelButtonText: {
      color: colors.text,
      fontSize: 16,
      fontWeight: '600',
    },
    submitButton: {
      flex: 1,
      height: 50,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      borderRadius: 14,
      backgroundColor: colors.primary,
    },
    submitButtonText: {
      color: colors.background,
      fontSize: 16,
      fontWeight: '700',
    },
    submitButtonDisabled: {
      opacity: 0.4,
    },
  }),

  // Modal "Editar consumo" de una entrada del historial (usa además el namespace `modal`)
  editarConsumo: StyleSheet.create({
    cuerpo: {
      flexGrow: 0,
    },
    etiquetaFila: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginBottom: 10,
    },
    etiqueta: {
      color: colors.text,
      fontSize: 15,
      fontWeight: '500',
    },
    // Campo partido en dos (fecha | hora)
    campoDoble: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.background,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: 14,
      overflow: 'hidden',
    },
    campoMitad: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 14,
      height: 50,
      gap: 8,
    },
    campoSeparador: {
      width: 1,
      height: 26,
      backgroundColor: colors.border,
    },
    campo: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 14,
      height: 50,
      gap: 8,
      backgroundColor: colors.background,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: 14,
    },
    campoActivo: {
      backgroundColor: 'rgba(120, 232, 72, 0.08)', // colors.primary al 8%
    },
    campoTexto: {
      flex: 1,
      color: colors.text,
      fontSize: 16,
      fontWeight: '500',
    },
    campoTextoHora: {
      marginLeft: 4,
    },
    // Panel desplegado bajo un campo (calendario, ruedas de hora o grid)
    panel: {
      marginTop: 8,
      backgroundColor: colors.background,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: 14,
      padding: 8,
    },
    monsterFila: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      marginTop: 20,
    },
    miniatura: {
      width: 72,
      height: 84,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.background,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: 14,
    },
    miniaturaImagen: {
      width: 60,
      height: 72,
    },
    monsterColumna: {
      flex: 1,
    },
    etiquetaMonster: {
      color: colors.textMuted,
      fontSize: 14,
      marginBottom: 6,
    },
    // Grid de Monster: mismo aspecto que las tarjetas del glosario, en pequeño
    grid: {
      maxHeight: 300,
      padding: 0,
    },
    gridContenido: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      padding: 8,
    },
    celda: {
      alignItems: 'center',
      padding: 6,
      borderRadius: 12,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
      backgroundColor: colors.surface,
    },
    celdaSeleccionada: {
      borderColor: colors.primary,
      borderWidth: 1.5,
    },
    celdaImagen: {
      width: 64,
      height: 64,
      borderRadius: 8,
      backgroundColor: colors.background,
    },
    // Alto reservado a 2 líneas para que todas las celdas midan lo mismo
    celdaTexto: {
      color: colors.text,
      fontSize: 12,
      fontWeight: '700',
      textAlign: 'center',
      marginTop: 4,
      minHeight: 32,
    },
    celdaCheck: {
      position: 'absolute',
      top: 4,
      right: 4,
    },
    error: {
      color: colors.danger,
      fontSize: 13,
      marginTop: 12,
    },
  }),

  // Calendario de react-native-ui-datepicker (claves = las de la librería) con los colores de la app
  calendario: StyleSheet.create({
    header: {
      marginBottom: 6,
    },
    month_selector_label: {
      color: colors.text,
      fontSize: 16,
      fontWeight: '700',
      textTransform: 'capitalize',
    },
    year_selector_label: {
      color: colors.text,
      fontSize: 16,
      fontWeight: '700',
    },
    time_selector_label: {
      color: colors.primary,
      fontSize: 16,
      fontWeight: '700',
    },
    weekday_label: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: '600',
      textTransform: 'uppercase',
    },
    day: {
      borderRadius: 8,
    },
    day_label: {
      color: colors.text,
    },
    today: {
      borderColor: colors.primary,
      borderWidth: 1,
    },
    today_label: {
      color: colors.primary,
    },
    selected: {
      backgroundColor: colors.primary,
    },
    selected_label: {
      color: colors.background,
      fontWeight: '700',
    },
    outside_label: {
      color: colors.textDim,
    },
    disabled_label: {
      color: colors.textDim,
      opacity: 0.5,
    },
    month: {
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: 8,
    },
    month_label: {
      color: colors.text,
      textTransform: 'capitalize',
    },
    selected_month: {
      backgroundColor: colors.primary,
    },
    selected_month_label: {
      color: colors.background,
      fontWeight: '700',
    },
    year: {
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: 8,
    },
    year_label: {
      color: colors.text,
    },
    active_year: {
      borderColor: colors.primary,
    },
    active_year_label: {
      color: colors.primary,
    },
    selected_year: {
      backgroundColor: colors.primary,
    },
    selected_year_label: {
      color: colors.background,
      fontWeight: '700',
    },
    time_label: {
      color: colors.text,
      fontSize: 22,
      fontWeight: '600',
    },
    time_selected_indicator: {
      backgroundColor: colors.surface,
      borderRadius: 8,
    },
    // Modo rango (RangoFechasModal): extremos con `selected`, días intermedios con el relleno
    range_fill: {
      backgroundColor: 'rgba(120, 232, 72, 0.18)', // colors.primary al 18%
    },
    range_middle_label: {
      color: colors.text,
    },
  }),

  // Modal "Elegir fechas" (usa además los namespaces `modal` y `calendario`)
  rangoFechas: StyleSheet.create({
    calendario: {
      backgroundColor: colors.background,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: 14,
      padding: 8,
    },
    resumen: {
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      marginTop: 16,
    },
    resumenTexto: {
      color: colors.primary,
      fontSize: 16,
      fontWeight: '700',
    },
    resumenDias: {
      color: colors.textMuted,
      fontSize: 14,
    },
    resumenVacio: {
      color: colors.textMuted,
      fontSize: 14,
    },
    quitar: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: 6,
      marginTop: 12,
    },
    quitarTexto: {
      color: colors.textMuted,
      fontSize: 14,
      textDecorationLine: 'underline',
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
      flex: 1,
      flexBasis: 0,
      minWidth: 0,
      flexDirection: 'column',
      alignItems: 'flex-start',
      paddingHorizontal: 8,
    },
    infoText: {
      color: colors.text,
      fontSize: 15,
      paddingVertical: 4,
    },
    infoLabelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    primaryValue: {
      color: colors.text,
      fontSize: 38,
      fontWeight: '700',
    },
    unit_S: {
      color: colors.primary,
      fontSize: 22,
      fontWeight: '700',
    },
    unit_A: {
      color: colors.secondary,
      fontSize: 22,
      fontWeight: '700',
    },
    SecondaryValue: {
      color: colors.textMuted,
      fontSize: 15,
      fontWeight: '400',
    },
    percentage: {
      marginTop: 10,
      fontSize: 16,
      fontWeight: '700',
    }
  }),

  consumoCustomRow: StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: 16,
      marginVertical: 6.3,
      padding: 12.6,
      backgroundColor: colors.surface,
      borderRadius: 16.8,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
    },
    imagen: {
      width: 50.4,
      height: 50.4,
      borderRadius: 8.4,
      backgroundColor: colors.background,
    },
    info: {
      flex: 1,
      marginLeft: 12.6,
    },
    sabor: {
      color: colors.text,
      fontSize: 16.8,
      fontWeight: '700',
    },
    fecha: {
      color: colors.textMuted,
      fontSize: 13.65,
      marginTop: 2.1,
    },
    stats: {
      flexDirection: 'row',
      marginRight: 8.4,
    },
    statBlock: {
      flexDirection: 'row',
      alignItems: 'center',
      marginLeft: 14.7,
    },
    statIcon: {
      fontSize: 16.8,
      marginRight: 4.2,
    },
    statValue: {
      color: colors.text,
      fontSize: 14.7,
      fontWeight: '700',
    },
    statLabel: {
      color: colors.textMuted,
      fontSize: 11.55,
    },
    chevron: {
      color: colors.textMuted,
      fontSize: 21,
      marginLeft: 6.3,
    },
    // Fila resaltada mientras su desplegable de opciones está abierto
    containerSeleccionado: {
      borderColor: colors.danger,
    },
    // Desplegable de pulsación larga (eliminar entrada)
    menuOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.35)',
    },
    menu: {
      position: 'absolute',
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: 12.6,
      overflow: 'hidden',
      elevation: 8,
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingVertical: 14,
      paddingHorizontal: 16,
    },
    menuItemPulsado: {
      backgroundColor: colors.border,
    },
    menuItemTexto: {
      color: colors.text,
      fontSize: 15,
      fontWeight: '600',
    },
    menuSeparador: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
    },
    menuItemTextoPeligro: {
      color: colors.danger,
      fontSize: 15,
      fontWeight: '600',
    },
  }),

  // Pantalla de Estadísticas (diseño: "Neon Green Consumption Statistics Dashboard")
  stats: StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    // Tarjeta "Filtrando por" (estadísticas de un solo producto), encima de los rangos
    productoFiltro: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      marginHorizontal: 16,
      marginTop: 4,
      borderColor: colors.primary,
    },
    productoFiltroMiniatura: {
      width: 56,
      height: 68,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.background,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: 12,
    },
    productoFiltroImagen: {
      width: 46,
      height: 58,
    },
    productoFiltroTextos: {
      flex: 1,
    },
    productoFiltroEtiqueta: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: '600',
    },
    productoFiltroNombre: {
      color: colors.text,
      fontSize: 18,
      fontWeight: '700',
      marginTop: 2,
    },
    productoFiltroCategoria: {
      color: colors.textMuted,
      fontSize: 13,
      marginTop: 2,
    },
    contenido: {
      paddingHorizontal: 16,
      paddingBottom: 24,
      gap: 12,
    },
    fila: {
      flexDirection: 'row',
      gap: 8,
    },
    tarjeta: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: 16,
      padding: 14,
    },
    tarjetaCabecera: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginBottom: 12,
    },
    tarjetaTitulo: {
      color: colors.text,
      fontSize: 16,
      fontWeight: '700',
    },
    vacio: {
      color: colors.textMuted,
      fontSize: 14,
      textAlign: 'center',
      paddingVertical: 20,
    },

    // Tarjetas de totales (3 por fila)
    tarjetaTotal: {
      flex: 1,
      padding: 10,
    },
    tarjetaTotalCabecera: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    tarjetaTotalTitulo: {
      flex: 1,
      color: colors.text,
      fontSize: 12,
    },
    totalValor: {
      color: colors.text,
      fontSize: 24,
      fontWeight: '700',
      marginTop: 8,
    },
    totalUnidad: {
      fontSize: 16,
      fontWeight: '700',
    },
    totalDetalle: {
      color: colors.textMuted,
      fontSize: 11,
      marginTop: 2,
    },
    cambioFila: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
      marginTop: 8,
    },
    cambioTexto: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: '600',
    },
    cambioComparacion: {
      color: colors.textMuted,
      fontSize: 10,
      marginTop: 2,
    },

    // Leyenda del gráfico de evolución
    leyenda: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 4,
    },
    leyendaPunto: {
      width: 8,
      height: 8,
      borderRadius: 4,
      marginLeft: 6,
    },
    leyendaTexto: {
      color: colors.textMuted,
      fontSize: 11,
    },

    // Métricas diarias: una tarjeta por fila (icono + título a la izquierda, valor a la derecha)
    metricas: {
      gap: 8,
    },
    tarjetaMetrica: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
    },
    metricaTitulo: {
      flex: 1,
      color: colors.text,
      fontSize: 14,
    },
    metricaValores: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 6,
    },
    metricaValor: {
      color: colors.text,
      fontSize: 17,
      fontWeight: '700',
    },
    metricaDetalle: {
      color: colors.textMuted,
      fontSize: 12,
    },

    // Distribución por sabores
    distribucion: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    donut: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    donutLogo: {
      position: 'absolute',
      width: 56,
      height: 56,
    },
    saboresLista: {
      flex: 1,
      gap: 10,
    },
    saborFila: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    saborImagen: {
      width: 18,
      height: 32,
    },
    saborSinImagen: {
      width: 14,
      height: 14,
      borderRadius: 7,
      marginHorizontal: 2,
    },
    saborTextos: {
      flex: 1,
    },
    saborNombre: {
      color: colors.text,
      fontSize: 13,
      fontWeight: '600',
    },
    saborConsumos: {
      color: colors.textMuted,
      fontSize: 11,
    },
    saborPorcentaje: {
      color: colors.text,
      fontSize: 12,
      width: 34,
      textAlign: 'right',
    },
    saborBarra: {
      width: 50,
    },

    // Racha actual
    racha: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    rachaTextos: {
      flex: 1,
    },
    rachaTitulo: {
      color: colors.primary,
      fontSize: 15,
      fontWeight: '700',
    },
    rachaSubtitulo: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 2,
    },
    rachaValor: {
      color: colors.text,
      fontSize: 17,
      fontWeight: '700',
      marginLeft: -6,
    },
  }),

  // Detalle de una entrada del historial (ConsumoDetailScreen)
  consumoDetail: StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      paddingBottom: 24,
    },
    hero: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingBottom: 20,
    },
    heroImagen: {
      width: 90,
      height: 160,
    },
    heroTexts: {
      flex: 1,
      marginLeft: 16,
    },
    categoriaPill: {
      alignSelf: 'flex-start',
      paddingHorizontal: 10,
      paddingVertical: 3,
      borderRadius: 999,
      backgroundColor: colors.primary,
      marginBottom: 8,
    },
    categoriaPillText: {
      color: colors.background,
      fontSize: 13,
      fontWeight: '700',
    },
    heroSabor: {
      color: colors.text,
      fontSize: 24,
      fontWeight: '800',
    },
    heroFechaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginTop: 6,
    },
    heroFecha: {
      color: colors.textMuted,
      fontSize: 14,
    },
    heroStats: {
      flexDirection: 'row',
      gap: 16,
      marginTop: 12,
    },
    miniStat: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    miniStatValor: {
      color: colors.text,
      fontSize: 18,
      fontWeight: '700',
    },
    miniStatUnidad: {
      fontSize: 14,
      fontWeight: '700',
    },
    fichaButton: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: 14,
      paddingLeft: 14,
      paddingRight: 10,
      minHeight: 40,
      borderRadius: 999,
      borderColor: colors.border,
      borderWidth: 1,
    },
    fichaButtonText: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '600',
    },
    card: {
      marginHorizontal: 16,
      marginBottom: 12,
      padding: 16,
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    cardTitle: {
      flex: 1,
      color: colors.text,
      fontSize: 17,
      fontWeight: '700',
    },
    cardHeaderNote: {
      color: colors.textMuted,
      fontSize: 13,
    },
    cardHeaderDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
      marginVertical: 12,
    },
    // Tarjeta "Tu Nª lata de …" / "Desbloqueaste este sabor"
    saborCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    saborCardDestacada: {
      borderColor: colors.primary,
      borderWidth: 1,
    },
    saborIcon: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.background,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
    },
    saborIconDestacado: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    saborTexts: {
      flex: 1,
    },
    saborTitulo: {
      color: colors.text,
      fontSize: 16,
      fontWeight: '700',
    },
    saborSubtitulo: {
      color: colors.textMuted,
      fontSize: 13,
      marginTop: 2,
    },
    // Barras de aportación al día (cafeína / azúcar)
    barra: {
      marginBottom: 14,
    },
    barraLabelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    barraLabel: {
      flex: 1,
      color: colors.text,
      fontSize: 14,
    },
    barraValor: {
      color: colors.text,
      fontSize: 15,
      fontWeight: '700',
    },
    barraMax: {
      color: colors.textMuted,
      fontSize: 13,
      fontWeight: '400',
    },
    barraTrack: {
      flexDirection: 'row',
      height: 8,
      borderRadius: 4,
      marginTop: 8,
      backgroundColor: colors.border,
      overflow: 'hidden',
    },
    barraSegmento: {
      height: '100%',
    },
    barraSegmentoAntes: {
      opacity: 0.35,   // lo que ya llevabas ese día, atenuado frente a lo que añade esta lata
    },
    barraNota: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 6,
    },
    barraNotaAviso: {
      color: colors.warning,
    },
    totalDia: {
      color: colors.textMuted,
      fontSize: 13,
      marginTop: 2,
    },
    // Ritmo
    ritmoRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
    },
    ritmoRowSeparada: {
      marginTop: 14,
    },
    ritmoTexts: {
      flex: 1,
    },
    ritmoValor: {
      flex: 1,
      color: colors.text,
      fontSize: 15,
      fontWeight: '600',
    },
    ritmoNota: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 4,
    },
    // Latas del mismo día (sin navegación)
    lataRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingVertical: 8,
      paddingHorizontal: 8,
      borderRadius: 12,
      borderColor: 'transparent',
      borderWidth: 1,
    },
    lataRowActual: {
      borderColor: colors.primary,
      backgroundColor: colors.background,
    },
    lataHora: {
      width: 44,
      color: colors.textMuted,
      fontSize: 13,
      fontWeight: '600',
    },
    lataImagen: {
      width: 24,
      height: 36,
    },
    lataSabor: {
      flex: 1,
      color: colors.text,
      fontSize: 15,
    },
    lataPill: {
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 999,
      backgroundColor: colors.primary,
    },
    lataPillText: {
      color: colors.background,
      fontSize: 11,
      fontWeight: '700',
    },
    lataCafeina: {
      color: colors.textMuted,
      fontSize: 13,
      minWidth: 56,
      textAlign: 'right',
    },
    // Acciones
    footer: {
      flexDirection: 'row',
      gap: 12,
      paddingHorizontal: 16,
      paddingTop: 8,
      paddingBottom: 12,
      backgroundColor: colors.background,
    },
    editButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      minHeight: 52,
      borderRadius: 16,
      borderColor: colors.border,
      borderWidth: 1,
    },
    editButtonText: {
      color: colors.text,
      fontSize: 16,
      fontWeight: '700',
    },
    deleteButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      minHeight: 52,
      borderRadius: 16,
      borderColor: colors.danger,
      borderWidth: 1,
    },
    deleteButtonConfirmando: {
      backgroundColor: colors.danger,
    },
    deleteButtonText: {
      color: colors.danger,
      fontSize: 16,
      fontWeight: '700',
    },
    deleteButtonTextConfirmando: {
      color: colors.text,
    },
  }),
};

export default styles;