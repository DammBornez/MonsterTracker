/**
 * Acceso a la pila de vistas de detalle desde cualquier pantalla/componente.
 * El estado de la pila vive en App.tsx; aquí solo se expone push/goBack.
 */

import { createContext, useContext } from 'react';
import type { Route } from './routes';

type StackNavigation = {
  push: (route: Route) => void;
  goBack: () => void;
};

export const StackNavigationContext = createContext<StackNavigation>({
  push: () => {},
  goBack: () => {},
});

export function useStackNavigation() {
  return useContext(StackNavigationContext);
}
