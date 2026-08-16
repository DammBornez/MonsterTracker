# Ideas creativas para la Alfa / complementos — Monster Tracker

Brainstorm sobre el resumen técnico existente (ver `monster-tracker-resumen.md`). Agrupado por si encaja en la Alfa (fases 1-6 ya definidas) o es un complemento posterior.

## Encaja bien en la Alfa (bajo coste, refuerza el flujo core)

- **Alta manual cuando el barcode no está en catálogo**: si el escaneo no encuentra `MonsterProduct`, formulario rápido en el momento (nombre + sabor) que crea el registro con los campos nutricionales a completar después. Evita que un escaneo "fallido" rompa el flujo de registrar el consumo.
- **Cola de sincronización offline**: guardar el escaneo localmente (SQLite local vía Capacitor, o simplemente `Preferences`/IndexedDB) si no hay red, y reenviar a la API cuando vuelva la conexión. Encaja con el punto que ya anotaste de que el móvil no puede usar `localhost` — mientras resuelves IP/túnel, el registro no se pierde.
- **Endpoint de estadísticas agregadas en el backend** (GROUP BY día/semana/mes en EF Core) en vez de traer todas las filas y calcular en Angular. Mejor arquitectura de cara a la fase 5 de gráficas, y es buen ejercicio de aprendizaje en EF Core (`GroupBy`, proyecciones).
- **Campo `Quantity` ya cubre packs**, pero conviene añadir `PriceEstimate` opcional (en `MonsterProduct` o en `ConsumptionEntry` si varía por compra) para poder sacar gasto acumulado casi gratis en la fase 5.
- **Editar/borrar entradas**: el escáner en campo real falla (mala luz, lata abollada) — un CRUD mínimo sobre `ConsumptionEntry` para corregir entradas erróneas evita catálogo sucio desde el día uno.

## Complementan el dashboard (fase 5, mismo esfuerzo que lo ya planeado)

- **Cafeína/azúcar acumulados por día** contra un umbral configurable (ej. 400 mg/día EFSA para adultos) — aviso visual simple, sin bloquear nada, es solo tu propio dato.
- **Heatmap tipo "contribuciones de GitHub"** por día de consumo — visualmente vistoso y fácil con los datos que ya vas a tener agregados por día.
- **Ranking de sabores** y "% del catálogo global probado" — motivador para seguir escaneando sabores nuevos, y valida que el catálogo semilla está creciendo bien.
- **Gasto acumulado** si añades `PriceEstimate` (ver arriba).

## Complementos técnicos (aprendizaje, no bloquean la Alfa)

- **Seed versionado**: mantener el catálogo semilla como JSON en el repo (no solo en la BD) para poder recrear la base de datos desde cero y llevar histórico de qué fuentes aportaron qué dato — útil dado que mezclas Open Food Facts, Caffeineinformer, USDA y la web oficial.
- **Tests unitarios de la normalización UPC-A → EAN-13**: es la pieza con más "gotchas" (padding de ceros, distintos países) y es barata de testear de forma aislada.
- **Exportar datos a CSV/JSON** desde la API — te permite jugar con tus propios datos en Excel/Python fuera de la app, en línea con el objetivo de aprendizaje.
- **Notificación local (Capacitor Local Notifications)**: recordatorio suave o aviso si un día te pasas del umbral de cafeína que definas — no requiere backend adicional, es puro cliente.

## Fuera de alcance por ahora (anotado por si cambia el foco)

- Multiusuario / login / social — contradice explícitamente el "sin ambición de producto público".
- Mapa de tiendas o comparador de precios — interesante pero es una feature de otro tipo de app; dejarlo para si el proyecto crece.