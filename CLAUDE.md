# Monster Tracker

App móvil de uso **personal** (sin login, sin multiusuario) para registrar y visualizar el consumo de Monster Energy. Proyecto de aprendizaje técnico (portfolio del plan de estudio .NET del usuario) + utilidad real para él mismo. Sin ambición de producto público por ahora.

## Flujo core
Escanear el código de barras de la lata → se registra un consumo con fecha → se ve en tablas/gráficas.

## Alcance de la Alfa

Escaneo de código de barras, introducción manual de código de barras, contador total de latas consumidas + contadores de calorías/azúcar/cafeína, mapa de calor de consumos por día, catálogo de Monster completable, y gasto acumulado (opcional).

- **Alta manual + catálogo completable es un único flujo, no dos features separadas**: se escanea o teclea un código; si no existe en el catálogo, aparece un formulario rápido de alta con los campos nutricionales pendientes de completar después.
- El endpoint de estadísticas agregadas por día (`GroupBy` en EF Core) se construye en la **fase 1** (backend base), no se espera a la fase 5 — el mapa de calor y los contadores dependen de él.
- `PriceEstimate` (gasto acumulado) también se adelanta a la Alfa como campo opcional del catálogo.

**Pendiente de decidir** (señalado, no incluido todavía en el alcance de la Alfa): edición/borrado de entradas de consumo (corregir escaneos fallidos) y cola de sincronización offline (no perder un registro si falla la conexión del móvil con la API).

## Arquitectura

```
React Native (móvil, CLI bare)  →  HTTP/JSON  →  ASP.NET Core Web API + EF Core  →  SQLite (dev) → SQL Server (después)
```

- **Backend**: ASP.NET Core Web API en C# + EF Core. Empieza con SQLite para iterar rápido; migración a SQL Server más adelante cambiando el proveedor y regenerando migraciones (cuidado con diferencias de tipos entre ambos). No cambia por la decisión de frontend de abajo — sigue siendo una API HTTP/JSON agnóstica del cliente.
- **App móvil**: React Native, **CLI bare** (no Expo) — proyecto con carpeta `android/` nativa propia, reutilizando directamente el entorno Android ya montado (ver `docs/setup-entorno-android.md`) en vez de un wrapper como Capacitor.
- **Escáner de código de barras**: `react-native-vision-camera` (usa Google ML Kit por debajo para el frame processor de códigos). Soporta EAN-13 y UPC-A — normalizar UPC-A (12 dígitos, típico EE. UU.) añadiendo un cero a la izquierda para guardarlo como EAN-13 de 13 dígitos y evitar problemas de búsqueda.
- **Futuro (no ahora)**: posible frontend web en Angular más adelante, consumiendo la misma API. No condiciona nada del backend ni de la app móvil actual.

> Decisión (2026-09-08): se descarta Angular + Capacitor como app móvil, sustituido por React Native CLI bare. Motivo: preferencia del usuario por el ecosistema React Native para desarrollo móvil nativo; Angular queda reservado para un eventual frontend web futuro, no para la app.

## Modelo de datos

Una única base de datos física con **dos esquemas lógicos** (`usuarios` y `monster`), no dos bases de datos separadas. Motivo: Azure SQL Database no permite JOIN directo entre bases de datos distintas sin funcionalidad adicional, y la consulta más habitual de la app (cruzar consumos con catálogo/nutrición para los contadores) necesita justo ese cruce. Con esquemas dentro de una única BD se mantiene el mismo aislamiento lógico sin ese problema, y funciona igual en SQLite que en Azure SQL.

- **`usuarios.Consumos`**: `Id`, `IdMonster` (FK), `FechaConsumo`, `Cantidad`.
- **`monster.Catalogo`**: `Id` (PK autoincremental — **no** el `Barcode`, así se puede corregir un barcode mal introducido sin romper las FK de consumos ya registrados), `Nombre`, `Categoría`/`Línea`, `País`/`Mercado`, `Barcode` (UNIQUE), `Precio` (opcional), `Moneda` (opcional).
- **`monster.Nutricion`**: `Id`, `IdMonster` (FK), `Cafeína`, `Azúcar`, `Calorías`, `Sal`, `Vitaminas`, `ServingSizeMl` (tamaño de referencia, imprescindible para que los valores nutricionales tengan sentido).
- Relación `Catalogo` 1-a-1 `Nutricion`, `Catalogo` 1-a-N `Consumos`. Sin entidad de usuario.
- El barcode es único por combinación **sabor + tamaño + país/mercado**, no por sabor: el mismo sabor en dos países, o la misma lata individual vs. en pack, son filas distintas del catálogo.

## Fuentes de datos para el catálogo

1. Latas reales que consume el usuario (dato 100% exacto) — prioridad.
2. Open Food Facts (global) — barcode + calorías + azúcar.
3. Caffeineinformer.com — cafeína (dato flojo en Open Food Facts), útil para importados de EE. UU.
4. USDA FoodData Central — verificación de formulaciones USA.
5. monsterenergy.com (dominio por país) — desempate si las fuentes no coinciden.

## Plan de construcción por fases (Alfa)

1. Backend base: Web API + EF Core + SQLite, modelos (esquemas `usuarios`/`monster`), CRUD + endpoint de consumo + endpoint de estadísticas agregadas por día (`GroupBy`), probado con Swagger.
2. Semilla del catálogo (latas propias + fuentes externas).
3. Scaffold de la app React Native (CLI bare), formulario manual de alta, validar flujo completo contra la API.
4. Integrar `react-native-vision-camera` + escáner, probar en móvil físico.
5. Gráficas/dashboard (mapa de calor ya cubierto en la Alfa; aquí van los complementos restantes).
6. Migrar SQLite → SQL Server.

Complementos de fase 5 y técnicos (seed versionado en JSON, tests de normalización UPC-A→EAN-13, export CSV/JSON, notificaciones locales): ver `docs/ideas-alfa-complementos.md`.

**Fuera de alcance por ahora**: multiusuario/login/social, mapa de tiendas o comparador de precios.

## Notas prácticas pendientes

- En dispositivo físico, la app no puede usar `localhost` para hablar con la API — hace falta la IP local (o un túnel).
- iOS requiere Xcode/macOS — con el setup actual (VM Windows sobre host Linux), centrarse en Android primero.
- Probar el escáner en móvil real, no en emulador.
- Azure SQL Database tiene un tier gratuito permanente (no solo la prueba de 12 meses): hasta 10 BD gratis por suscripción, 100.000 seg-vCore y 32 GB/BD al mes, sin caducidad, con auto-pausa para coste cero si se supera el límite. Decisión: no activarlo todavía — no caduca, así que no hay prisa, y con el esquema aún en definición trabajar contra una BD remota solo añade fricción sin beneficio. Se retoma la migración cuando el esquema esté estable, coincidiendo con las pruebas del flujo completo en el móvil (de paso resuelve el problema de `localhost` en dispositivo físico de arriba).

## Contexto del usuario (aplicar siempre)

Este proyecto es el portfolio central del plan de estudio del usuario hacia Desarrollador .NET junior/mid (reemplaza al anterior "Calorie Tracker"). Prefiere partir de scaffolds/código funcional antes que teoría, itera con capturas y pasos concretos, y trabaja el código real solo en sesiones de escritorio/VM. Comunicación en castellano, respuestas estructuradas y sin muros de texto.

## Estado — actualizar esta sección al final de cada sesión de trabajo

- **Fase actual**: migración de arquitectura móvil completada (Angular+Capacitor → React Native CLI bare). Backend sin cambios. Lista para arrancar Fase 1 formal (backend).
- **Último hito**: `frontend/` (Angular+Capacitor) eliminado del repo. Scaffold nuevo en `mobile/` (`@react-native-community/cli init`, React Native 0.87.1) compilando con el mismo entorno Android ya montado (JDK 21 + Android SDK cmdline-tools, sin tocar variables de entorno) — `gradlew assembleDebug` da `BUILD SUCCESSFUL`. Escáner integrado: `react-native-vision-camera@4.7.3` con el **CodeScanner nativo** (`VisionCamera_enableCodeScanner=true` / `enableFrameProcessors=false` en `android/gradle.properties`, deliberado para no arrastrar Reanimated/Skia/Worklets, que solo hacen falta para frame processors custom) + permiso de cámara en `AndroidManifest.xml`. Nota: la v5 de vision-camera exige peer deps `react-native-nitro-modules`/`react-native-nitro-image` (arquitectura Nitro) — se descartó por añadir complejidad innecesaria para el caso de uso; v4.7.3 es la elegida. `mobile/` aún no se ha probado en el dispositivo físico (solo build de escritorio); UI todavía es la plantilla por defecto de React Native, sin pantallas propias.
- **Próximo paso**: (1) probar `mobile/` en el móvil físico vía el ADB inalámbrico ya emparejado, (2) arrancar Fase 1 del backend (ASP.NET Core Web API + EF Core + SQLite) en `backend/`, (3) más adelante (fase 3 del plan), pantallas propias + cliente HTTP hacia la API.
