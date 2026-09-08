# Monster Tracker — Resumen del proyecto

## Concepto
- App móvil de uso personal (sin login, sin multiusuario) para registrar y visualizar el consumo de Monster.
- Flujo core: escanear el código de barras de la lata → se registra un consumo con fecha → se puede ver en tablas/gráficas.
- Sin ambición de producto público por ahora, foco en aprendizaje técnico + utilidad personal.

## Arquitectura técnica

> Nota: sección superada por `CLAUDE.md` → "Arquitectura" (fuente canónica). Resumen aquí solo para contexto histórico.

```
React Native (móvil, CLI bare)  →  HTTP/JSON  →  ASP.NET Core Web API + EF Core  →  SQLite (dev) → SQL Server (después)
```

- Backend: ASP.NET Core Web API en C# + EF Core. Empieza con SQLite para iterar rápido; migración a SQL Server más adelante cambiando el proveedor y regenerando migraciones (ojo con diferencias de tipos entre ambos). Sin cambios por la decisión de frontend de abajo.
- App móvil: React Native, CLI bare (no Expo) — decisión tomada el 2026-09-08, sustituye a Angular + Capacitor. Angular queda reservado para un eventual frontend web futuro.
- Escáner de código de barras: `react-native-vision-camera` (Google ML Kit por debajo). Soporta EAN-13 y UPC-A — normalizar UPC-A (12 dígitos, típico de EE. UU.) añadiendo un cero a la izquierda para guardarlo como EAN-13 de 13 dígitos y evitar problemas de búsqueda.

## Modelo de datos

> Nota: sección superada por `CLAUDE.md` → "Modelo de datos" (fuente canónica, se actualiza con más frecuencia). Resumen aquí solo para contexto histórico.

Una única base de datos con dos esquemas lógicos (`usuarios` y `monster`), no dos BD separadas (Azure SQL no permite JOIN entre bases de datos distintas sin funcionalidad adicional).

- `usuarios.Consumos`: `Id`, `IdMonster` (FK), `FechaConsumo`, `Cantidad`.
- `monster.Catalogo`: `Id` (PK autoincremental, no el barcode), `Nombre`, `Categoría`/`Línea`, `País`/`Mercado`, `Barcode` (UNIQUE), `Precio` (opcional), `Moneda` (opcional).
- `monster.Nutricion`: `Id`, `IdMonster` (FK), `Cafeína`, `Azúcar`, `Calorías`, `Sal`, `Vitaminas`, `ServingSizeMl`.
- Relación `Catalogo` 1-a-1 `Nutricion`, `Catalogo` 1-a-N `Consumos`. Sin entidad de usuario.

## Fuentes de datos para el catálogo

- Open Food Facts (global, no solo España) — fuente principal: barcode + calorías + azúcar.
- Caffeineinformer.com — para completar cafeína (dato flojo en Open Food Facts), especialmente útil para productos de importación de EE. UU.
- USDA FoodData Central — verificación adicional para formulaciones USA.
- monsterenergy.com (dominio por país) — desempate cuando otras fuentes no coincidan.
- Estrategia práctica: primero las latas reales que consumes (dato 100% exacto), luego completar con las fuentes de arriba.

## Plan de construcción por fases

1. Backend base: Web API + EF Core + SQLite, modelos, CRUD + endpoint de consumo + endpoint de estadísticas agregadas por día (`GroupBy`), probado con Swagger.
2. Semilla del catálogo (tus latas + fuentes externas).
3. Scaffold de la app React Native (CLI bare), formulario manual, validar el flujo completo.
4. Integrar `react-native-vision-camera` + escáner, probar en móvil físico.
5. Gráficas/dashboard.
6. Migrar SQLite → SQL Server.

## Notas prácticas pendientes

- En dispositivo físico, la app no puede usar `localhost` para hablar con la API — hace falta la IP local de tu VM (o un túnel).
- iOS requiere Xcode/macOS — con tu setup (VM Windows sobre host Linux), mejor centrarte en Android primero.
- Probar el escáner en móvil real, no en emulador.