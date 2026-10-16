# Monster Tracker

App móvil personal para registrar y visualizar el consumo de Monster Energy: escaneas el código de barras de la lata, se guarda el consumo con su fecha y lo ves en contadores, un mapa de calor y el historial.

Es un proyecto de aprendizaje (portfolio .NET + React Native) y una utilidad de uso propio: sin login, sin multiusuario y sin servidor en tiempo real.

> **Estado:** Alfa en desarrollo. Pantallas principales funcionando en dispositivo físico Android; vistas de detalle creadas y enlazadas, pendientes de contenido.

---

## Funcionalidades

**Implementadas**

- **Escáner de código de barras** (EAN-13 / UPC-A) con la cámara, normalizando UPC-A a EAN-13 y con *cooldown* para no duplicar lecturas.
- **Introducción manual** del código cuando la cámara no lo lee.
- **Inicio**: cafeína y azúcar de hoy frente al límite diario, mapa de calor de consumos y últimos consumos.
- **Historial** de consumos con filtros (todos, última semana, último mes).
- **Glosario**: catálogo coleccionable de sabores, con progreso de la colección y filtros por línea (Monster Energy, Ultra, Juiced, Rehab).
- **Navegación en pila** hacia las vistas de detalle (botón atrás de Android incluido), sin ciclos.

**En construcción** (vistas creadas, sin contenido todavía)

- Detalle por nutriente (cafeína / azúcar), consumo con mapa de calor ampliado, detalle de día, detalle de consumo, ficha de producto y estadísticas.

**Pendiente de decidir**

- Editar / borrar consumos, alta rápida de un producto que no está en el catálogo y sincronización opcional entre el móvil y la API.

## Arquitectura

```
React Native (CLI bare)  →  SQLite embebida en el teléfono      ← app de uso diario, funciona sin red

ASP.NET Core Web API + EF Core  →  SQLite (PC)                   ← herramienta de curación del catálogo maestro
```

- **La app no depende de la API.** El historial y el catálogo viven en una base de datos SQLite dentro del teléfono, así que funciona fuera de casa y sin el PC encendido. El catálogo se precarga en el primer arranque desde un JSON empaquetado con la app.
- **El backend .NET** es la herramienta para curar el catálogo maestro (importar fuentes, fusionar duplicados por EAN, normalizar nutrición). De ahí sale la semilla que se empaqueta en la app.

## Stack

| Parte | Tecnología |
|---|---|
| App móvil | React Native 0.87 (CLI bare, sin Expo), TypeScript |
| Base de datos móvil | `react-native-sqlite-storage` |
| Escáner | `react-native-vision-camera` 4 (Google ML Kit) |
| Gráficas e iconos | `react-native-chart-kit`, `react-native-svg` + `react-native-svg-transformer` (iconos Lucide) |
| Backend | ASP.NET Core Web API (.NET 10), EF Core 10, SQLite, OpenAPI |
| Diseño | Figma (pantallas, componentes y mapa de navegación) |

## Estructura del repositorio

```
MonsterTracker/
├── mobile/                      App React Native
│   ├── App.tsx                  Tabs + pila de vistas de detalle
│   ├── android/                 Proyecto nativo Android
│   └── src/
│       ├── screens/             Pantallas (Inicio, Escáner, Historial, Glosario y vistas de detalle)
│       ├── components/          Componentes reutilizables (filas, cabeceras, chips…)
│       ├── navigation/          Barra inferior, rutas y navegación en pila
│       ├── database/            Esquema SQLite, repositorios e importación de la semilla
│       ├── assets/              Iconos SVG, imágenes de latas y semilla del catálogo
│       ├── styles.ts            Todos los estilos, agrupados por pantalla/componente
│       └── colors.ts            Paleta de la app
├── backend/
│   └── MonsterTracker.Api/      Web API de curación del catálogo
│       ├── Controllers/         Catálogo (búsqueda por barcode) y consumos
│       ├── Models/ · Dtos/      Entidades EF Core y contratos de la API
│       ├── Data/                DbContext y CatalogSeeder
│       ├── Migrations/          Migraciones de EF Core
│       └── Seed/                Semillas JSON versionadas del catálogo
└── docs/                        Setup del entorno, ideas y resumen del proyecto
```

## Modelo de datos

```
Catalogo 1 ── 1 Nutricion
Catalogo 1 ── N Consumos
```

- **Catalogo**: `Id` (no el barcode, para poder corregirlo sin romper consumos), `Nombre`, `Sabor`, `Categoria`, `Pais`, `Barcode` (único, opcional), `Descripcion`, `Notas`.
- **Nutricion**: `Cafeina`, `Azucar`, `Calorias`, `Sodio` (mg), `Taurina` (mg), `NutrientesExtraJson`, `ServingSizeMl`. Los valores son por lata.
- **Consumos**: `IdMonster`, `FechaConsumo`, `Cantidad`.

Borrar un producto del catálogo **no** borra sus consumos (`RESTRICT`); su ficha nutricional sí se borra en cascada.

El barcode identifica una combinación de sabor + tamaño + país: el mismo sabor en otro país o tamaño es otra fila.

## Puesta en marcha

### Requisitos

- Node.js ≥ 22.11
- JDK 21 y Android SDK (ver [`docs/setup-entorno-android.md`](docs/setup-entorno-android.md), configurado sin Android Studio)
- .NET 10 SDK (solo para el backend)
- Un móvil Android físico: el escáner no funciona en el emulador

### App móvil (Android)

```sh
cd mobile
npm install
```

**Debug** (Fast Refresh, necesita Metro y el móvil conectado por ADB):

```sh
npx react-native start                          # Metro, dejar corriendo
cd android
./gradlew installDebug -PreactNativeDevServerPort=8081
adb reverse tcp:8081 tcp:8081
adb shell am start -n com.mobile.debug/com.mobile.MainActivity
```

**Release** (JS empaquetado, funciona sin PC):

```sh
cd mobile/android
./gradlew installRelease
adb shell am start -n com.mobile/com.mobile.MainActivity
```

Las dos variantes se instalan a la vez como apps separadas (`com.mobile.debug` y `com.mobile`).

> En Windows, `npx react-native run-android` no encuentra `gradlew.bat` en este entorno; por eso se usa el flujo manual de arriba. Más notas sobre la depuración inalámbrica y MIUI en [`CLAUDE.md`](CLAUDE.md).

### Backend de curación

```sh
cd backend/MonsterTracker.Api
dotnet ef database update                                      # crea monstertracker.db
dotnet run -- seed monster_products_alcampo_carrefour.json     # importa la semilla (no hace nada si ya hay datos)
dotnet run                                                     # arranca la API
```

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/catalog/barcode/{barcode}` | Producto por código de barras |
| `GET` | `/api/consumo` | Lista de consumos |
| `POST` | `/api/consumo` | Registra un consumo |

En desarrollo, el documento OpenAPI está en `/openapi/v1.json`.

## Catálogo

El catálogo actual tiene **27 productos verificados** con fichas reales de supermercado (Alcampo, Carrefour, Mercadona). Los valores de etiqueta "por 100 ml" se han convertido a "por lata".

Los datos que la fuente no da de forma directa, como el sodio a partir de la sal o la taurina a partir de un porcentaje, se dejan vacíos en lugar de estimarse.

Fuentes, por orden de prioridad: latas reales → Open Food Facts → Caffeineinformer → USDA FoodData Central → monsterenergy.com.

## Documentación

- [`CLAUDE.md`](CLAUDE.md): alcance de la Alfa, decisiones de arquitectura y estado actual (fuente canónica).
- [`docs/setup-entorno-android.md`](docs/setup-entorno-android.md): instalación del entorno Android en Windows.
- [`docs/ideas-alfa-complementos.md`](docs/ideas-alfa-complementos.md): ideas y complementos priorizados.
- [`docs/resumen-proyecto.md`](docs/resumen-proyecto.md): resumen inicial del proyecto (histórico).
