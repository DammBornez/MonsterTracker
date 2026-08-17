# Monster Tracker

App móvil de uso **personal** (sin login, sin multiusuario) para registrar y visualizar el consumo de Monster Energy. Proyecto de aprendizaje técnico (portfolio del plan de estudio .NET del usuario) + utilidad real para él mismo. Sin ambición de producto público por ahora.

## Flujo core
Escanear el código de barras de la lata → se registra un consumo con fecha → se ve en tablas/gráficas.

## Arquitectura

```
Angular + Capacitor (móvil)  →  HTTP/JSON  →  ASP.NET Core Web API + EF Core  →  SQLite (dev) → SQL Server (después)
```

- **Backend**: ASP.NET Core Web API en C# + EF Core. Empieza con SQLite para iterar rápido; migración a SQL Server más adelante cambiando el proveedor y regenerando migraciones (cuidado con diferencias de tipos entre ambos).
- **Frontend**: Angular consumiendo la API vía `HttpClient`.
- **Empaquetado móvil**: Capacitor envuelve el build de Angular y da acceso a APIs nativas (cámara).
- **Escáner de código de barras**: plugin `@capacitor-mlkit/barcode-scanning` (Google ML Kit). Soporta EAN-13 y UPC-A — normalizar UPC-A (12 dígitos, típico EE. UU.) añadiendo un cero a la izquierda para guardarlo como EAN-13 de 13 dígitos y evitar problemas de búsqueda.

## Modelo de datos

- `MonsterProduct` (catálogo): `Id`, `Name`, `Flavor`, `Barcode`, `Country`/`Market` (diferenciar versiones de importación), `ServingSizeMl`, `Calories`, `SugarG`, `CaffeineMg` (+ campos nutricionales opcionales a futuro).
- `ConsumptionEntry` (registro): `Id`, `MonsterProductId` (FK), `ConsumedAt`, `Quantity`.
- Relación 1-a-N. Sin entidad de usuario.

## Fuentes de datos para el catálogo

1. Latas reales que consume el usuario (dato 100% exacto) — prioridad.
2. Open Food Facts (global) — barcode + calorías + azúcar.
3. Caffeineinformer.com — cafeína (dato flojo en Open Food Facts), útil para importados de EE. UU.
4. USDA FoodData Central — verificación de formulaciones USA.
5. monsterenergy.com (dominio por país) — desempate si las fuentes no coinciden.

## Plan de construcción por fases (Alfa)

1. Backend base: Web API + EF Core + SQLite, modelos, CRUD + endpoint de consumo, probado con Swagger.
2. Semilla del catálogo (latas propias + fuentes externas).
3. Frontend Angular en navegador (sin Capacitor), formulario manual, validar flujo completo.
4. Envolver con Capacitor + escáner, probar en móvil físico.
5. Gráficas/dashboard.
6. Migrar SQLite → SQL Server.

Ideas ya evaluadas para meter **dentro** de la Alfa (bajo coste, refuerzan el flujo core — ver detalle en `docs/ideas-alfa-complementos.md`):
- Alta manual cuando el barcode no está en catálogo.
- Cola de sincronización offline (el móvil no puede usar `localhost`, hace falta IP local o túnel mientras tanto).
- Endpoint de estadísticas agregadas en el backend (`GroupBy` en EF Core) en vez de calcular en Angular.
- Campo `PriceEstimate` opcional para gasto acumulado casi gratis en fase 5.
- CRUD mínimo de editar/borrar `ConsumptionEntry` (el escáner falla en campo real: mala luz, lata abollada).

Complementos de fase 5 (dashboard) y técnicos (seed versionado en JSON, tests de normalización UPC-A→EAN-13, export CSV/JSON, notificaciones locales): ver `docs/ideas-alfa-complementos.md`.

**Fuera de alcance por ahora**: multiusuario/login/social, mapa de tiendas o comparador de precios.

## Notas prácticas pendientes

- En dispositivo físico, la app no puede usar `localhost` para hablar con la API — hace falta la IP local (o un túnel).
- iOS requiere Xcode/macOS — con el setup actual (VM Windows sobre host Linux), centrarse en Android primero.
- Probar el escáner en móvil real, no en emulador.

## Contexto del usuario (aplicar siempre)

Este proyecto es el portfolio central del plan de estudio del usuario hacia Desarrollador .NET junior/mid (reemplaza al anterior "Calorie Tracker"). Prefiere partir de scaffolds/código funcional antes que teoría, itera con capturas y pasos concretos, y trabaja el código real solo en sesiones de escritorio/VM. Comunicación en castellano, respuestas estructuradas y sin muros de texto.

## Estado — actualizar esta sección al final de cada sesión de trabajo

- **Fase actual**: pipeline móvil validado en build, pendiente de instalar en dispositivo físico. Antes de arrancar Fase 1 formal (backend).
- **Último hito**: `frontend/` (Angular standalone mínimo, pantalla casi en blanco) + Capacitor + plataforma Android agregada. Entorno de build Android instalado desde cero sin Android Studio (JDK 21 + Android SDK cmdline-tools, ver `docs/setup-entorno-android.md`) y **`gradlew assembleDebug` compila OK** — APK generado en `frontend/android/app/build/outputs/apk/debug/app-debug.apk`.
- **Bloqueo actual — instalar en el móvil físico**: se descartó el USB passthrough (VirtualBox no exponía el dispositivo a Windows) y se descartó el emulador (esta VM no tiene virtualización anidada habilitada, correría sin aceleración). Camino elegido: **ADB inalámbrico**. Se detectó que la VM está en modo de red **NAT** (IP `10.0.2.x`), lo que aísla la VM del móvil por Wi-Fi. **Siguiente paso exacto**: el usuario tiene que cambiar el adaptador de red de la VM en VirtualBox de NAT a **Adaptador puente (Bridged)** (con la VM apagada, en el host), y después retomar: confirmar con `ipconfig` que la VM tiene IP del rango del router (no `10.0.2.x`), y seguir con el emparejamiento de ADB inalámbrico (Opciones de desarrollador → Depuración inalámbrica → Emparejar con código, en el móvil) para poder ejecutar `npx cap run android` / `adb install`.
- **Próximo paso después de instalar en el móvil**: arrancar Fase 1 — scaffold del backend (ASP.NET Core Web API + EF Core + SQLite), carpeta `backend/` en la raíz del repo (hermana de `frontend/`).
