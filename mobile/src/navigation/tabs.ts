/**
 * Definición de las 4 vistas del navbar inferior.
 * Icono en emoji para no depender de una librería de iconos con fuentes
 * nativas (evita linking adicional, ver notas de setup en CLAUDE.md).
 */

export type TabKey = 'inicio' | 'escaner' | 'historial' | 'glosario';

export type TabDefinition = {
  key: TabKey;
  label: string;
  icon: string;
};

export const TABS: TabDefinition[] = [
  { key: 'inicio', label: 'Inicio', icon: '🏠' },
  { key: 'escaner', label: 'Escáner', icon: '📷' },
  { key: 'historial', label: 'Historial', icon: '📜' },
  { key: 'glosario', label: 'Glosario', icon: '📖' },
];
