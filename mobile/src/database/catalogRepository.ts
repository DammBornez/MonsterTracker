import {getDatabase} from './db';
import type {ImageSourcePropType} from 'react-native';
import type {CatalogoResponse, NutricionResponse} from '../services/catalogApi';

export type GlosarioItem = {
  id: number;
  sabor: string;
  categoria: string | null;
  imagen: ImageSourcePropType | null;
  blocked: boolean;
};

function mapRowToCatalogoResponse(row: any): CatalogoResponse {
  const tieneNutricion = row.Cafeina !== null || row.Azucar !== null || row.Calorias !== null
    || row.Sodio !== null || row.Taurina !== null || row.NutrientesExtraJson !== null
    || row.ServingSizeMl !== null;

  const nutricion: NutricionResponse | null = tieneNutricion
    ? {
        cafeina: row.Cafeina,
        azucar: row.Azucar,
        calorias: row.Calorias,
        sodio: row.Sodio,
        taurina: row.Taurina,
        nutrientesExtraJson: row.NutrientesExtraJson,
        servingSizeMl: row.ServingSizeMl,
      }
    : null;

  return {
    id: row.Id,
    nombre: row.Nombre,
    sabor: row.Sabor,
    categoria: row.Categoria,
    pais: row.Pais,
    barcode: row.Barcode,
    descripcion: row.Descripcion,
    notas: row.Notas,
    nutricion,
  };
}

/** Equivalente local de fetchCatalogoByBarcode (catalogApi.ts) — misma firma,
 *  consulta la BD del teléfono en vez de la API remota. */
export async function fetchCatalogoByBarcodeLocal(barcode: string): Promise<CatalogoResponse | null> {
  const db = await getDatabase();

  const [result] = await db.executeSql(
    `SELECT c.Id, c.Nombre, c.Sabor, c.Categoria, c.Pais, c.Barcode, c.Descripcion,
            c.Notas,
            n.Cafeina, n.Azucar, n.Calorias, n.Sodio, n.Taurina, n.NutrientesExtraJson, n.ServingSizeMl
     FROM Catalogo c
     LEFT JOIN Nutricion n ON n.IdMonster = c.Id
     WHERE c.Barcode = ?`,
    [barcode],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapRowToCatalogoResponse(result.rows.item(0));
}

/** Un producto del catálogo por Id (ficha de producto), o null si no existe. */
export async function getCatalogoByIdLocal(id: number): Promise<CatalogoResponse | null> {
  const db = await getDatabase();

  const [result] = await db.executeSql(
    `SELECT c.Id, c.Nombre, c.Sabor, c.Categoria, c.Pais, c.Barcode, c.Descripcion,
            c.Notas,
            n.Cafeina, n.Azucar, n.Calorias, n.Sodio, n.Taurina, n.NutrientesExtraJson, n.ServingSizeMl
     FROM Catalogo c
     LEFT JOIN Nutricion n ON n.IdMonster = c.Id
     WHERE c.Id = ?`,
    [id],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapRowToCatalogoResponse(result.rows.item(0));
}

export async function getAllCatalogoLocal(): Promise<CatalogoResponse[]> {
  const db = await getDatabase();

  const [result] = await db.executeSql(
    `SELECT c.Id, c.Nombre, c.Sabor, c.Categoria, c.Pais, c.Barcode, c.Descripcion,
            c.Notas,
            n.Cafeina, n.Azucar, n.Calorias, n.Sodio, n.Taurina, n.NutrientesExtraJson, n.ServingSizeMl
     FROM Catalogo c
     LEFT JOIN Nutricion n ON n.IdMonster = c.Id`,
  );

  const catalogo: CatalogoResponse[] = [];
  for (let i = 0; i < result.rows.length; i++) {
    catalogo.push(mapRowToCatalogoResponse(result.rows.item(i)));
  }
  return catalogo;
}

export async function getUnlockedDrinks(): Promise<{id: number}[]> {
  const db = await getDatabase();

  const [result] = await db.executeSql(
    `SELECT DISTINCT IdMonster AS Id FROM Consumos`,
  );

  const unlockedDrinks: number[] = [];
  for (let i = 0; i < result.rows.length; i++) {
    unlockedDrinks.push(result.rows.item(i).Id);
  }
  return unlockedDrinks.map((id) => ({ id }));
}