/**
 * Vistas de detalle que se apilan por encima de los tabs, con sus parámetros.
 * Ver el mapa de navegación en Figma (página "Flujo de navegación").
 */

export type Route =
  | { name: 'fichaProducto'; idMonster: number }
  | { name: 'estadisticas'; idMonster?: number } // idMonster → filtrada por ese producto
  | { name: 'detalleConsumo'; idConsumo: number };

/**
 * Apila una vista. Si ya hay una vista del mismo tipo en la pila, se vuelve a
 * ella (con los parámetros nuevos) en vez de apilarla otra vez — evita ciclos
 * como Ficha → Estadísticas → Ficha → …
 */
export function pushRoute(stack: Route[], route: Route): Route[] {
  const existing = stack.findIndex(r => r.name === route.name);
  return existing >= 0 ? [...stack.slice(0, existing), route] : [...stack, route];
}
