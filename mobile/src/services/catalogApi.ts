// IP local del backend en la red del usuario (ver notas de "localhost en dispositivo
// físico" en CLAUDE.md). Cambiar si la IP de la máquina de desarrollo cambia.
const API_BASE_URL = 'http://192.168.1.45:5096';

export type NutricionResponse = {
  cafeina: number | null;
  azucar: number | null;
  calorias: number | null;
  sodio: number | null;
  taurina: number | null;
  nutrientesExtraJson: string | null;
  servingSizeMl: number | null;
};

export type CatalogoResponse = {
  id: number;
  nombre: string;
  sabor: string | null;
  categoria: string | null;
  pais: string | null;
  barcode: string | null;
  descripcion: string | null;
  descripcionFuenteUrl: string | null;
  notas: string | null;
  precio: number | null;
  moneda: string | null;
  nutricion: NutricionResponse | null;
};

/** Devuelve el producto si existe, o null si el barcode no está en el catálogo (404). */
export async function fetchCatalogoByBarcode(barcode: string): Promise<CatalogoResponse | null> {
  const response = await fetch(`${API_BASE_URL}/api/catalog/barcode/${barcode}`);

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Error consultando el catálogo: ${response.status}`);
  }

  return (await response.json()) as CatalogoResponse;
}
