# Ideas creativas para la Alfa / complementos — Monster Tracker

Brainstorm sobre el resumen técnico existente (ver `monster-tracker-resumen.md`). Agrupado por si encaja en la Alfa (fases 1-6 ya definidas) o es un complemento posterior.

## Reclasificadas: ahora forman parte del núcleo de la Alfa (antes eran complemento de fase 5)

Ver `CLAUDE.md` → "Alcance de la Alfa". Se adelantan porque el flujo de contadores/mapa de calor/gasto depende de ellas desde el principio, no tiene sentido esperar a fase 5:

- **Endpoint de estadísticas agregadas en el backend** (GROUP BY día en EF Core) en vez de traer todas las filas y calcular en Angular. Se construye en **fase 1** (backend base), junto con el resto del backend. Buen ejercicio de aprendizaje en EF Core (`GroupBy`, proyecciones).
- **Heatmap de consumos por día** ("tipo contribuciones de GitHub") — depende directamente de los datos que da el endpoint agregado anterior, así que sube de rango junto con él.
- **Campo `PriceEstimate`** (en `monster.Catalogo`) para gasto acumulado — pasa a ser opcional dentro de la Alfa, no complemento de fase 5.

## Encaja bien en la Alfa (bajo coste, refuerza el flujo core)

- **Alta manual + catálogo completable**: tratado como un único flujo (no como dos features separadas) — se escanea o teclea un código, y si no existe en el catálogo aparece un formulario rápido de alta con los campos nutricionales pendientes de completar después. Evita que un escaneo "fallido" rompa el flujo de registrar el consumo.

## Pendientes de decidir (señaladas, no incluidas todavía en el alcance de la Alfa)

- **Cola de sincronización offline**: guardar el escaneo localmente (`AsyncStorage` o SQLite local vía `react-native-sqlite-storage`) si no hay red, y reenviar a la API cuando vuelva la conexión. Encaja con el punto ya anotado de que el móvil no puede usar `localhost` — mientras se resuelve IP/túnel, el registro no se pierde.
- **Editar/borrar entradas**: el escáner en campo real falla (mala luz, lata abollada) — un CRUD mínimo sobre `usuarios.Consumos` para corregir entradas erróneas evita datos sucios desde el día uno.

## Complementan el dashboard (fase 5, mismo esfuerzo que lo ya planeado)

- **Cafeína/azúcar acumulados por día** contra un umbral configurable (ej. 400 mg/día EFSA para adultos) — aviso visual simple, sin bloquear nada, es solo tu propio dato.
- **Ranking de sabores** y "% del catálogo global probado" — motivador para seguir escaneando sabores nuevos, y valida que el catálogo semilla está creciendo bien.

## Complementos técnicos (aprendizaje, no bloquean la Alfa)

- **Seed versionado**: mantener el catálogo semilla como JSON en el repo (no solo en la BD) para poder recrear la base de datos desde cero y llevar histórico de qué fuentes aportaron qué dato — útil dado que mezclas Open Food Facts, Caffeineinformer, USDA y la web oficial.
- **Tests unitarios de la normalización UPC-A → EAN-13**: es la pieza con más "gotchas" (padding de ceros, distintos países) y es barata de testear de forma aislada.
- **Exportar datos a CSV/JSON** desde la API — te permite jugar con tus propios datos en Excel/Python fuera de la app, en línea con el objetivo de aprendizaje.
- **Notificación local (`@notifee/react-native` o `react-native-push-notification`)**: recordatorio suave o aviso si un día te pasas del umbral de cafeína que definas — no requiere backend adicional, es puro cliente.

## Fuera de alcance por ahora (anotado por si cambia el foco)

- Multiusuario / login / social — contradice explícitamente el "sin ambición de producto público".
- Mapa de tiendas o comparador de precios — interesante pero es una feature de otro tipo de app; dejarlo para si el proyecto crece.