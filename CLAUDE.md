# Monster Tracker

App móvil de uso **personal** (sin login, sin multiusuario) para registrar y visualizar el consumo de Monster Energy. Proyecto de aprendizaje técnico (portfolio del plan de estudio .NET del usuario) + utilidad real para él mismo. Sin ambición de producto público por ahora.

## Flujo core
Escanear el código de barras de la lata → se registra un consumo con fecha → se ve en tablas/gráficas.

## Alcance de la Alfa

Escaneo de código de barras, introducción manual de código de barras, contador total de latas consumidas + contadores de calorías/azúcar/cafeína, mapa de calor de consumos por día (bloques fijos de 4 meses: ene-abr, may-ago, sep-dic).

- **Decisión (2026-11-14)**: se saca de la Alfa el alta de latas no reconocidas (formulario rápido de alta / catálogo completable desde el móvil). Un código que no está en el catálogo se ignora en silencio en el escáner; el catálogo se amplía desde la herramienta de curación del PC.
- Tras un escaneo reconocido, la app registra el consumo y vuelve a la pantalla de Inicio (desmonta la cámara para evitar escaneos múltiples).
- El endpoint de estadísticas agregadas por día (`GroupBy` en EF Core) se construye en la **fase 1** (backend base), no se espera a la fase 5 — el mapa de calor y los contadores dependen de él.
- **Decisión (2026-10-12)**: se descarta el gasto acumulado — se eliminan `Precio`, `Moneda` y `DescripcionFuenteUrl` de `Catalogo` (backend y BD local del móvil).

**Pendiente de decidir** (señalado, no incluido todavía en el alcance de la Alfa): edición/borrado de entradas de consumo (corregir escaneos fallidos), mecanismo exacto de importación del catálogo semilla a la BD local del móvil en el primer arranque, y si en algún momento se añade una sincronización opcional entre esa BD local y la API .NET (ver "Arquitectura" → Decisión 2026-09-26).

## Arquitectura

```
React Native (móvil, CLI bare)  →  SQLite local embebida (react-native-sqlite-storage)   ← app en uso diario

ASP.NET Core Web API + EF Core  →  SQLite (PC)   ← herramienta de curación del catálogo maestro, no servidor en tiempo real de la app
```

- **App móvil**: React Native, **CLI bare** (no Expo) — proyecto con carpeta `android/` nativa propia, reutilizando directamente el entorno Android ya montado (ver `docs/setup-entorno-android.md`) en vez de un wrapper como Capacitor.
- **Persistencia de la app**: SQLite **embebida en el propio teléfono** vía `react-native-sqlite-storage` — el historial de consumos y el catálogo viven en el dispositivo, sin depender de red ni de que el PC del usuario esté encendido. El catálogo se precarga en el primer arranque desde un asset empaquetado con la app (JSON de semilla o BD ya poblada — mecanismo exacto pendiente, ver "Alcance de la Alfa" → Pendiente de decidir).
- **Backend .NET**: ASP.NET Core Web API en C# + EF Core + SQLite, corriendo en el PC del usuario. Ya no es una dependencia en tiempo real de la app móvil — pasa a ser la **herramienta de curación del catálogo maestro** (scraping de tiendas, limpieza de duplicados/EAN, normalización de nutrición), tal como ya se ha estado usando en la práctica. Conserva su valor de portfolio .NET (ver "Contexto del usuario"); queda abierta, no decidida, una sincronización futura entre la BD local del móvil y esta BD maestra.
- **Escáner de código de barras**: `react-native-vision-camera` (usa Google ML Kit por debajo para el frame processor de códigos). Soporta EAN-13 y UPC-A — normalizar UPC-A (12 dígitos, típico EE. UU.) añadiendo un cero a la izquierda para guardarlo como EAN-13 de 13 dígitos y evitar problemas de búsqueda.
- **Futuro (no ahora)**: posible frontend web en Angular más adelante, consumiendo la API .NET (en su papel de herramienta de curación, o de una futura API de sync). No condiciona nada del backend ni de la app móvil actual.

> Decisión (2026-09-08): se descarta Angular + Capacitor como app móvil, sustituido por React Native CLI bare. Motivo: preferencia del usuario por el ecosistema React Native para desarrollo móvil nativo; Angular queda reservado para un eventual frontend web futuro, no para la app.

> **Decisión (2026-09-26)**: la app móvil deja de depender de la API .NET remota para el uso diario — historial y catálogo pasan a vivir en una BD SQLite local dentro del propio teléfono (`react-native-sqlite-storage`). Motivo: la arquitectura anterior (móvil → HTTP → API en el PC del usuario) solo funcionaba con el móvil en la misma red WiFi que el PC — fuera de esa red (el caso de uso real: escanear una lata fuera de casa) la app no podía ni leer ni guardar nada, lo que iba contra el propósito básico de la app. La API .NET no se descarta: pasa a ser la herramienta de curación de datos en el PC (rol que ya cumplía de facto en las últimas sesiones), conservando su valor de portfolio .NET. Sin decidir todavía: mecanismo exacto de import del catálogo al teléfono en el primer arranque, y si se añade en el futuro una sincronización opcional entre la BD del móvil y la API.

## Modelo de datos

Una única base de datos física con **dos esquemas lógicos** (`usuarios` y `monster`), no dos bases de datos separadas. Motivo: Azure SQL Database no permite JOIN directo entre bases de datos distintas sin funcionalidad adicional, y la consulta más habitual de la app (cruzar consumos con catálogo/nutrición para los contadores) necesita justo ese cruce. Con esquemas dentro de una única BD se mantiene el mismo aislamiento lógico sin ese problema.

> **Corrección (2026-09-12, verificado al implementar)**: SQLite **no soporta esquemas** — EF Core los ignora silenciosamente si se configuran (avisa en build/migraciones y genera tablas planas sin ningún prefijo). La fase SQLite de la Alfa usa por tanto tablas planas (`Catalogo`, `Nutricion`, `Consumos`, sin prefijo de esquema); los esquemas reales `usuarios`/`monster` se introducen al migrar a SQL Server/Azure SQL, que es además cuando la razón original (JOIN entre bases de datos distintas) llega a aplicar de verdad.

- **`usuarios.Consumos`**: `Id`, `IdMonster` (FK), `FechaConsumo`, `Cantidad`.
- **`monster.Catalogo`**: `Id` (PK autoincremental — **no** el `Barcode`, así se puede corregir un barcode mal introducido sin romper las FK de consumos ya registrados), `Nombre` (nombre comercial completo), `Sabor` (nombre normalizado del sabor, ej. "Original Green" — clave para agrupar variantes de tamaño/país del mismo sabor en gráficas por tipo), `Categoría`/`Línea` (opcional), `País`/`Mercado`, `Barcode` (**UNIQUE, nullable** — hay variantes de país/sabor conocidas pero con barcode aún sin confirmar; SQLite/SQL Server permiten múltiples `NULL` bajo índice único), `Descripción` (opcional, texto de la ficha oficial de monsterenergy.com/es-es), `Notas` (opcional, avisos de fiabilidad del dato, ej. discrepancias entre fuentes).
- **`monster.Nutricion`**: `Id`, `IdMonster` (FK), `Cafeína`, `Azúcar`, `Calorías`, `Sodio` (mg — **no** "Sal": las fuentes dan sodio, no el equivalente en sal/NaCl, y no se convierte para no introducir un dato estimado), `Taurina` (mg, opcional — ingrediente característico de los energéticos), `NutrientesExtraJson` (texto JSON libre y opcional, para vitaminas/minerales/aminoácidos/ginseng/guaraná y demás nutrientes secundarios que varían mucho de un producto a otro — sin columna propia por cada uno), `ServingSizeMl` (tamaño de referencia, imprescindible para que los valores nutricionales tengan sentido).
- Relación `Catalogo` 1-a-1 `Nutricion`, `Catalogo` 1-a-N `Consumos`. Sin entidad de usuario.
- El barcode es único por combinación **sabor + tamaño + país/mercado**, no por sabor: el mismo sabor en dos países, o la misma lata individual vs. en pack, son filas distintas del catálogo.
- **Metadatos de procedencia por campo** (qué fuente dio cada dato nutricional) **no se guardan en la BD** — viven solo en el JSON de semilla versionado en el repo (ver "Fuentes de datos para el catálogo"), que es la referencia de auditoría. La BD solo guarda `Notas` como aviso legible suelto, no el detalle campo a campo.
- **Borrado de `Catalogo` → `Consumos` es `RESTRICT`, no `CASCADE`** (el valor por defecto de EF Core para FK obligatoria): borrar un producto del catálogo no debe arrastrar en silencio el historial de consumos asociado. `Catalogo` → `Nutricion` sí sigue en cascada (dependiente 1-a-1, sin motivo para dejar huérfana la ficha nutricional).

## Fuentes de datos para el catálogo

1. Latas reales que consume el usuario (dato 100% exacto) — prioridad.
2. Open Food Facts (global) — barcode + calorías + azúcar.
3. Caffeineinformer.com — cafeína (dato flojo en Open Food Facts), útil para importados de EE. UU.
4. USDA FoodData Central — verificación de formulaciones USA.
5. monsterenergy.com (dominio por país) — desempate si las fuentes no coinciden.

Ya existe una primera consolidación real de estas fuentes en `monster_products_consolidated (1).json` (139 productos, ~33% con barcode+nutrición completos, resto pendiente de completar vía el flujo de catálogo completable). Al importarla: **fusionar entradas que comparten el mismo barcode** (el JSON trae ~3 casos de un mismo producto con dos nombres — ej. renombrado de línea, o ficha en dos idiomas — que violarían la `UNIQUE` de `Barcode` si se insertan tal cual).

> Nota (2026-09-26): las fases 1 y 2 de abajo se hicieron pensando en el backend como servidor en tiempo real de la app; tras la Decisión 2026-09-26 (ver "Arquitectura"), ese trabajo pasa a valer como **herramienta de curación del catálogo maestro** en el PC, no como dependencia de la app móvil. Las fases 3-4 en adelante ya no validan "contra la API", sino contra la BD SQLite local del propio móvil.

1. Backend base (ahora: herramienta de curación): Web API + EF Core + SQLite, modelos (esquemas `usuarios`/`monster`), CRUD + endpoint de consumo + endpoint de estadísticas agregadas por día (`GroupBy`), probado con Swagger.
2. Semilla del catálogo (latas propias + fuentes externas) — vive en esta BD de curación; de ahí se exporta lo que se empaqueta con la app móvil.
3. Scaffold de la app React Native (CLI bare), BD local SQLite embebida (`react-native-sqlite-storage`) con el catálogo precargado, formulario manual de alta, validar flujo completo contra la BD local.
4. Integrar `react-native-vision-camera` + escáner, probar en móvil físico.
5. Gráficas/dashboard (mapa de calor ya cubierto en la Alfa; aquí van los complementos restantes).
6. Revisar si sigue teniendo sentido "Migrar SQLite → SQL Server" para la BD de curación del PC (antes pensado para la BD de la app; ya no aplica igual tras la Decisión 2026-09-26).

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

- **Fase actual**: migración de arquitectura móvil completada y validada de punta a punta en dispositivo físico (Angular+Capacitor → React Native CLI bare). Backend sin cambios. Lista para arrancar Fase 1 formal (backend).
- **Último hito**: `mobile/` (React Native 0.87.1 + `react-native-vision-camera@4.7.3` con CodeScanner nativo, ver commits previos) probado en el móvil físico (`malachite`) y funcionando. Pantalla reducida a mínimo (`App.tsx` sin la plantilla `NewAppScreen`, solo fondo blanco + texto "Monster Tracker"), igual que el punto de partida que tuvo la versión Angular+Capacitor. Se configuraron las dos variantes de build para que convivan **instaladas a la vez** como apps separadas (`android/app/build.gradle`, `applicationIdSuffix ".debug"` en el build type `debug`): `com.mobile` (release, standalone, JS empaquetado con Hermes — no necesita Metro ni ADB) y `com.mobile.debug` (debug, requiere Metro + `adb reverse tcp:8081` + depuración inalámbrica activa, pero con Fast Refresh). Confirmado en el dispositivo que ambas arrancan y corren en paralelo sin conflicto.
- **Notas del flujo de instalación en este móvil (Xiaomi/MIUI `malachite`)**: (1) `npx react-native run-android` falla de forma reproducible en Windows en este entorno (no resuelve `gradlew.bat` al invocarlo internamente, tanto en Git Bash como en PowerShell) — usar el flujo manual: `gradlew.bat installDebug -PreactNativeDevServerPort=8081` (o `installRelease`) + `adb reverse tcp:8081 tcp:8081` + `npx react-native start` (Metro, dejar corriendo) + `adb shell am start -n <applicationId>/com.mobile.MainActivity`. (2) La depuración inalámbrica de este móvil **no es persistente**: cada sesión nueva hay que reactivarla a mano y reconectar (`adb mdns services` para descubrir IP:puerto automáticamente, `adb connect`; si falla con "failed to connect", el emparejamiento caducó y hace falta `adb pair <ip>:<puerto> <código>` desde "Emparejar dispositivo con código de emparejamiento"). (3) MIUI bloquea la primera instalación de cada `applicationId` nuevo con `INSTALL_FAILED_USER_RESTRICTED` — reintentar con `adb install -r <ruta-al-apk>` (usando el APK ya compilado) suele bastar; si no, revisar app Seguridad → "Instalar mediante USB".
- **Fase 1 (backend) — base de datos creada y poblada, sin endpoints todavía**: `backend/MonsterTracker.Api/` (el scaffold previo sin `.csproj` se descartó por completo, no tenía nada aprovechable — esquema de tablas en inglés ya obsoleto). Proyecto ASP.NET Core Web API (.NET 10, con Controllers) + EF Core 10 + SQLite creado desde cero, con `MonsterTracker.sln` en `backend/`. Modelos `Catalogo`/`Nutricion`/`Consumo` (carpeta `Models/`) y `MonsterTrackerContext` (carpeta `Data/`) reflejan el modelo de datos de arriba. Migración `InitialCreate` generada y aplicada. Al implementarlo salieron dos correcciones de diseño respecto a lo que decía este documento antes: **SQLite no soporta esquemas** (ver nota en "Modelo de datos") y el borrado `Catalogo → Consumos` se dejó en `RESTRICT` en vez del `CASCADE` por defecto de EF Core.
- **Semilla real importada (histórico)**: `Seed/monster_products_consolidated.json` (139 productos) versionado en el repo + comando repetible `dotnet run -- seed [archivo.json]` (`Data/CatalogSeeder.cs`) que puebla `Catalogo`/`Nutricion` vía EF Core y no hace nada si la tabla ya tiene datos. Normaliza UPC-A→EAN-13, fusiona los 3 pares de barcode duplicado de la semilla en una fila cada uno, y guarda `otherNutrients` tal cual en `NutrientesExtraJson`. `dotnet run -- seed` acepta ahora un segundo argumento opcional con el nombre del fichero de semilla (por defecto sigue siendo `monster_products_consolidated.json`), para poder reimportar sin tocar código.
- **Catálogo reiniciado con datos verificados en tienda (2026-09-26)**: se sustituyó la BD de trabajo por una nueva, sembrada solo con los **26 productos** confirmados escaneando fichas reales de Alcampo y Carrefour (23 con EAN, 3 pendientes: Lando Norris, Juiced Mixxd Punch, Rehab Tea+Peach). Semilla en `Seed/monster_products_alcampo_carrefour.json`. La BD antigua (136 productos, mezcla de fuentes con menor confianza) se conservó como `monstertracker_old.db` (no versionada, solo local) por si hace falta consultarla. Valores nutricionales convertidos de "por 100ml" (formato de etiqueta EU en ambas tiendas) a "por lata" multiplicando por `ServingSizeMl/100`; `Sodio` y `Taurina` se dejaron sin rellenar a propósito (las fuentes solo daban Sal en g y taurina en % de ingrediente, no el valor absoluto en mg — convertirlos sería estimar, ver política ya descrita arriba para `Sodio`). El plan es seguir ampliando este catálogo con más latas reales según se vayan escaneando/verificando, en vez de partir de la semilla combinada original.
- **`ConsumoController`/`ConsumoRequest`/`ConsumoResponse` añadidos**: `POST api/consumo` (da de alta un registro, valida que `IdMonster` exista) y `GET api/consumo` (lista, proyectado a `ConsumoResponse` para no filtrar la entidad de EF Core cruda). `mobile/src/services/consumoApi.ts` los consume; `ScannerScreen.tsx` llama a `postConsumo` tras cada escaneo resuelto, `HistoryScreen.tsx` pinta el resultado de `getConsumos` en un `FlatList`. Pendiente: el guard de `isProcessing` en `ScannerScreen` evita solapes pero no repeticiones del mismo código mientras sigue en cámara — produce varias filas duplicadas por un solo escaneo real (falta un cooldown por barcode+timestamp).
- **Decisión de arquitectura (2026-09-26): la app deja de depender de la API .NET remota en tiempo real** — ver "Arquitectura" → Decisión 2026-09-26 y `CLAUDE.md`. Motivo: la API solo es alcanzable en la misma red WiFi que el PC del usuario, lo que hace la app inutilizable fuera de casa. A partir de ahora: la app móvil necesita una BD SQLite propia embebida (`react-native-sqlite-storage`, decidido; aún no implementado), y la API .NET + `ConsumoController`/`CatalogController` recién construidos pasan a ser la herramienta de curación del catálogo en el PC, no el backend de la app. **Próximo paso real**: implementar la BD local SQLite en `mobile/` y el mecanismo de import del catálogo (26 productos) al primer arranque — todo lo construido hasta ahora en `backend/MonsterTracker.Api/Controllers/ConsumoController.cs` y `CatalogController.cs` sigue siendo válido como herramienta de curación, pero no es ya lo que consume la app en producción.
