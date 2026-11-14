/**
 * Acceso a la pila de vistas de detalle desde cualquier pantalla/componente.
 * El estado de la pila y del tab activo vive en App.tsx; aquí solo se expone
 * push/goBack y el cambio de tab (goToTab).
 */

import { createContext, useContext } from 'react';
import type { Route } from './routes';
import type { TabKey } from './tabs';

type StackNavigation = {
  push: (route: Route) => void;
  goBack: () => void;
  goToTab: (tab: TabKey) => void;
};

export const StackNavigationContext = createContext<StackNavigation>({
  push: () => {},
  goBack: () => {},
  goToTab: () => {},
});

export function useStackNavigation() {
  return useContext(StackNavigationContext);
}
