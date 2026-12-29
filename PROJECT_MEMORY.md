# Memoria técnica de MediRecord

## Identidad y punto de partida

MediRecord está dirigido a personas que necesitan llevar un registro personal de medicamentos en Android. La información sobre horarios, cumplimiento y existencias suele quedar dispersa. El producto previsto la reunirá en un registro local que funciona en modo avión.

**Última modificación · 2026-11-23.** Se implementó el cliente Android en Expo SDK 54 con 14 pantallas, persistencia SQLite y avisos locales. La documentación inicial precede al desarrollo móvil autorizado. Los módulos remotos continúan pendientes.

## Mapa para continuar

- [README.md](README.md) orienta al desarrollador y distingue comandos futuros de capacidades disponibles.
- [AGENTS.md](AGENTS.md) define el flujo de contribución. [DECISIONS.md](DECISIONS.md) conserva las razones y el estado de los ADR. [BACKLOG.md](BACKLOG.md) organiza el trabajo. [CHANGELOG.md](CHANGELOG.md) registra entregas.
- [frontend-design](frontend-design/SKILL.md) contiene los contratos de pantalla y tokens. [database-design](database-design/SKILL.md) mantiene el diccionario, diagrama ER e índices. [backend-development](backend-development/SKILL.md) contiene contratos remotos propuestos.

## Verificación disponible

La prueba en emulador con datos sintéticos cubrió alta, horario recurrente, toma en modo avión, saldo, estadísticas, preferencias persistentes y programación y cancelación de avisos. El APK interno está en entregables/MediRecord-0.1.0-Android.apk. Gradle completó assembleRelease con el plugin Android 8.11.0, CMake 3.22.1, NDK 27.1.12297006 y SDK 36. apksigner verificó su firma y adb confirmó la instalación. Se verificó arranque en modo avión, registro de una toma y persistencia del saldo y cumplimiento tras volver a abrir el APK. Las pruebas automatizadas usan una base temporal real y ejercitan también cambio estacional y restauración de una instantánea. La restauración también se comprobó en el emulador. Tras reiniciar Android y abrir la aplicación, se recuperaron los 35 avisos esperados. Android entregó un aviso local con la app en segundo plano. El texto visible fue «Tienes un recordatorio pendiente.». Las capturas están enlazadas en el README. La validación de fidelidad con las cuatro referencias y las pruebas en Android físico continúan pendientes.

## Arquitectura acordada

React Native, Expo, Expo Router y TypeScript para Android. Flujo previsto: pantalla → caso de uso → repositorio SQLite. Un adaptador Expo Notifications refleja la programación local en Android. Consultas y mutaciones del núcleo se resuelven en el dispositivo. La futura extensión NestJS, TypeORM y MySQL requiere autorización y trabajará sobre cambios ya confirmados en SQLite.

## Modelo y reglas de negocio propuestas

| Concepto | Datos e invariantes |
|---|---|
| Perfil y preferencias | UUID, nombre, nacimiento y campos médicos opcionales. Alergias y condiciones en filas separadas. Una configuración de notificaciones y accesibilidad por perfil. |
| Medicamento | Propietario, nombre, presentación, unidad, umbral y vencimiento. Movimiento inicial documentado. |
| Tratamiento y horario | Medicamento, cantidad, vigencia, estado y recurrencia en zona definida. Generar solo en fechas de tratamiento activo. Al editar, respetar ocurrencias resueltas y conciliar futuras. |
| Dosis programada | Una ocurrencia por horario y clave civil estable. Conservar cantidad e instante originales. Pendiente mientras carezca de resultado terminal. |
| Dosis pospuesta | Cambiar el próximo aviso de la misma ocurrencia. Mantener la hora original para el historial. Aplazar conserva existencias. |
| Historial de cumplimiento | Un único resultado terminal por ocurrencia, con fecha efectiva y desenlace. Una omisión explícita conserva el saldo. El paso de la hora por sí solo deja una dosis pendiente vencida. |
| Inventario | Saldo por suma de movimientos en unidad fija. Tomar descuenta una vez en la misma transacción del resultado. Reponer crea un movimiento positivo. Si el saldo es insuficiente, solicitar conciliación antes de registrar el consumo. |
| Vencimiento | Comparar fechas civiles en la zona acordada. Mostrar fecha y estado textual. El umbral es de 30 días. |
| Recordatorios | Guardar identificador del aviso. Revisar permisos y conciliar al reabrir, editar horario, reiniciar o cambiar de zona. Un aviso entregado no acredita una toma. |
| Estadísticas | Cálculo implementado: cumplimiento = tomadas / dosis programadas ya exigibles en el período × 100. Contar por instante original en el intervalo local semanal o mensual, excluir futuras y canceladas, incluir pendientes vencidas. Total registrado = tomadas + omitidas. Sin dosis exigibles, mostrar «Sin dosis en el período». |
| Sincronización futura | UUID estable, versión base, operaciones pendientes, acuses y cursor. La política de conflictos está propuesta en ADR-013. |

## Identidad y convenciones

El azul identifica información y navegación, el verde las acciones principales. Se prevén fondos claros, tarjetas redondeadas, tipografía escalable, iconos con texto y navegación inferior en inicio. La skill de frontend especifica los nueve colores y las catorce pantallas. Las capturas de la implementación están en docs/capturas. Faltan las cuatro imágenes oficiales para confirmar composición y tipografía.

Usar nombres de componentes y tipos en PascalCase, funciones y propiedades en camelCase y columnas SQL en snake_case con mapeo explícito. Los componentes expresan estados, los servicios validan transiciones y los repositorios parametrizan consultas. Traducir errores de dominio en mensajes accionables conservando el formulario. Registrar solo códigos técnicos desprovistos de información médica.

## Incidencias y actualización

El esquema físico v1 está en src/data/schema.ts. La instalación es de perfil único. Ajustes permite guardar y restaurar una instantánea local de toda la base. Los módulos de persistencia se reparten entre connection.ts, inventory.ts, schedules.ts y profile.ts. Las preferencias se agrupan en una fila y alergias y condiciones se normalizan por tipo. Las dosis usan milésimas de unidad, época Unix en milisegundos y una clave única por horario y día. Los avisos tienen ID estable derivado del UUID de la dosis. La cola remota sigue reservada. El vencimiento cercano usa 30 días y el cumplimiento aplica la fórmula descrita arriba. Los scripts vigentes están en el README.

Tras implementar una capacidad, anotar fecha, módulo, migración aplicable, evidencia de verificación y pendientes. Conservar las decisiones históricas, vincular el ADR que las sustituya y registrar problemas con causa y solución comprobadas. Excluir información de usuarios reales.
