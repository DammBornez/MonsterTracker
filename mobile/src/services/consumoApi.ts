const API_BASE_URL = 'http://192.168.1.45:5096';

export type ConsumoRequest = {
  idMonster: number;
  cantidad?: number;       // opcional, igual que en el backend (int?)
  fechaConsumo?: string;   // opcional, igual que en el backend
};

export type ConsumoResponse = {
  id: number;
  idMonster: number;
  cantidad: number;
  fechaConsumo: string;
};

export async function postConsumo(idMonster: number, cantidad: number = 1): Promise<ConsumoResponse> {
  const response = await fetch(`${API_BASE_URL}/api/consumo`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ idMonster, cantidad, fechaConsumo: new Date().toISOString() }),
  });

  if (!response.ok) {
    throw new Error(`Error al registrar el consumo: ${response.status}`);
  }

  return response.json() as Promise<ConsumoResponse>;
}

export async function getConsumos(): Promise<ConsumoResponse[]> {
  const response = await fetch(`${API_BASE_URL}/api/consumo`);
  if (!response.ok) {
    throw new Error(`Error al obtener los consumos: ${response.status}`);
  }
  return response.json() as Promise<ConsumoResponse[]>;
}