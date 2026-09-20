/**
 * Definición de las 4 vistas del navbar inferior.
 * nativas (evita linking adicional, ver notas de setup en CLAUDE.md).
 */

import { ComponentType } from 'react';
import { SvgProps } from 'react-native-svg';
import house_icon from '../assets/icons/house.svg';
import scanSquare_icon from '../assets/icons/scan-square.svg';
import bookmark_icon from '../assets/icons/bookmark.svg';
import rotateCcwClock_icon from '../assets/icons/rotate-ccw-clock.svg';

export type TabKey = 'inicio' | 'escaner' | 'historial' | 'glosario';

export type TabDefinition = {
  key: TabKey;
  label: string;
  icon: ComponentType<SvgProps>;
};

export const TABS: TabDefinition[] = [
  { key: 'inicio', label: 'Inicio', icon: house_icon },
  { key: 'escaner', label: 'Escáner', icon: scanSquare_icon },
  { key: 'historial', label: 'Historial', icon: bookmark_icon },
  { key: 'glosario', label: 'Glosario', icon: rotateCcwClock_icon },

];
