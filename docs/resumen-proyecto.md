# Monster Tracker — Resumen del proyecto

## Concepto
- App móvil de uso personal (sin login, sin multiusuario) para registrar y visualizar el consumo de Monster.
- Flujo core: escanear el código de barras de la lata → se registra un consumo con fecha → se puede ver en tablas/gráficas.
- Sin ambición de producto público por ahora, foco en aprendizaje técnico + utilidad personal.

## Arquitectura técnica

```
Angular + Capacitor (móvil)  →  HTTP/JSON  →  ASP.NET Core Web API + EF Core  →  SQLite (dev) → SQL Server (después)
```

- Backend: ASP.NET Core Web API en C# + EF Core. Empieza con SQLite para iterar rápido; migración a SQL Server más adelante cambiando el proveedor y regenerando migraciones (ojo con diferencias de tipos entre ambos).
- Frontend: Angular consumiendo la API vía `HttpClient`.
- Empaquetado móvil: Capacitor envuelve el build de Angular y da acceso a APIs nativas (cámara).
- Escáner de código de barras: plugin `@capacitor-mlkit/barcode-scanning` (basado en Google ML Kit). Soporta EAN-13 y UPC-A — normalizar UPC-A (12 dígitos, típico de EE. UU.) añadiendo un cero a la izquierda para guardarlo como EAN-13 de 13 dígitos y evitar problemas de búsqueda.

## Modelo de datos

- `MonsterProduct` (catálogo): `Id`, `Name`, `Flavor`, `Barcode`, `Country`/`Market` (para diferenciar versiones de importación), `ServingSizeMl`, `Calories`, `SugarG`, `CaffeineMg` + otros campos nutricionales opcionales a futuro.
- `ConsumptionEntry` (registro): `Id`, `MonsterProductId` (FK), `ConsumedAt`, `Quantity`.
- Relación 1-a-N entre ambas. Sin entidad de usuario.

## Fuentes de datos para el catálogo

- Open Food Facts (global, no solo España) — fuente principal: barcode + calorías + azúcar.
- Caffeineinformer.com — para completar cafeína (dato flojo en Open Food Facts), especialmente útil para productos de importación de EE. UU.
- USDA FoodData Central — verificación adicional para formulaciones USA.
- monsterenergy.com (dominio por país) — desempate cuando otras fuentes no coincidan.
- Estrategia práctica: primero las latas reales que consumes (dato 100% exacto), luego completar con las fuentes de arriba.

## Plan de construcción por fases

1. Backend base: Web API + EF Core + SQLite, modelos, CRUD + endpoint de consumo, probado con Swagger.
2. Semilla del catálogo (tus latas + fuentes externas).
3. Frontend Angular en navegador (sin Capacitor), formulario manual, validar el flujo completo.
4. Envolver con Capacitor + escáner, probar en móvil físico.
5. Gráficas/dashboard.
6. Migrar SQLite → SQL Server.

## Notas prácticas pendientes

- En dispositivo físico, la app no puede usar `localhost` para hablar con la API — hace falta la IP local de tu VM (o un túnel).
- iOS requiere Xcode/macOS — con tu setup (VM Windows sobre host Linux), mejor centrarte en Android primero.
- Probar el escáner en móvil real, no en emulador.