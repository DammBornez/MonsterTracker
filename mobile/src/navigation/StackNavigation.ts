/**
 * Acceso a la pila de vistas de detalle desde cualquier pantalla/componente.
 * El estado de la pila y del tab activo vive en App.tsx; aquí solo se expone
 * push/goBack y el cambio de tab (goToTab).
 *
 * datosVersion / notificarCambioDatos: las pestañas siguen montadas debajo de la pila,
 * así que no se recargan solas al volver. Una vista de detalle que cambie datos
 * (editar/borrar un consumo) llama a notificarCambioDatos(), y las pantallas que
 * muestran esos datos tienen datosVersion en las dependencias de su carga.
 */

import { createContext, useContext } from 'react';
import type { Route } from './routes';
import type { TabKey } from './tabs';

type StackNavigation = {
  push: (route: Route) => void;
  goBack: () => void;
  goToTab: (tab: TabKey) => void;
  datosVersion: number;
  notificarCambioDatos: () => void;
};

export const StackNavigationContext = createContext<StackNavigation>({
  push: () => {},
  goBack: () => {},
  goToTab: () => {},
  datosVersion: 0,
  notificarCambioDatos: () => {},
});

export function useStackNavigation() {
  return useContext(StackNavigationContext);
}
