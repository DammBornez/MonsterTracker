/**
 * Vistas de detalle que se apilan por encima de los tabs, con sus parámetros.
 * Ver el mapa de navegación en Figma (página "Flujo de navegación").
 */

export type NutrienteTipo = 'cafeina' | 'azucar';

export type Route =
  | { name: 'nutriente'; tipo: NutrienteTipo }
  | { name: 'mapaCalor' }
  | { name: 'detalleDia'; fecha: string } // YYYY-MM-DD
  | { name: 'detalleConsumo'; idConsumo: number; idMonster: number }
  | { name: 'fichaProducto'; idMonster: number }
  | { name: 'estadisticas'; idMonster?: number }; // idMonster → filtrada por ese producto

/**
 * Apila una vista. Si ya hay una vista del mismo tipo en la pila, se vuelve a
 * ella (con los parámetros nuevos) en vez de apilarla otra vez — evita ciclos
 * como Detalle → Ficha → Estadísticas → … → Detalle.
 */
export function pushRoute(stack: Route[], route: Route): Route[] {
  const existing = stack.findIndex(r => r.name === route.name);
  return existing >= 0 ? [...stack.slice(0, existing), route] : [...stack, route];
}
