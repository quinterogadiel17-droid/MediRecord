---
name: backend-development
description: Define y revisa contratos de sincronización y copias remotas para una fase futura de MediRecord con NestJS, TypeORM y MySQL. La implementación requiere autorización expresa.
---

# Servicios remotos futuros

La app móvil debe poder abrir, consultar SQLite y registrar tomas con el servidor desconectado. Esta skill documenta una propuesta. Iniciar desarrollo de servidor solo cuando el usuario autorice esa fase. Las respuestas de red se procesarán después de confirmar la operación local.

## Módulos y límites

| Módulos propuestos | Responsabilidad |
|---|---|
| AuthModule, UsersModule | Identidad remota, sesiones revocables y propietario de cada recurso. |
| ProfilesModule, MedicationsModule | Validar perfil y catálogo por propietario. |
| TreatmentsModule, SchedulesModule | Vigencia, recurrencias, fechas y zonas. |
| DoseRecordsModule, InventoryModule | Aplicar toma y movimiento correlacionado dentro de una misma transacción. |
| SyncModule | Recepción idempotente, versiones, conflictos, tombstones y cursor de descarga. |
| BackupModule | Crear y restaurar instantáneas por propietario con versión de esquema. |

Por ejemplo, un futuro módulo `sync/` agruparía `sync.module.ts`, `sync.controller.ts`, `sync.service.ts`, `dto/push-change.dto.ts` y `entities/applied-operation.entity.ts`. El controller extraería la identidad de la sesión autenticada y validaría el DTO. El servicio comprobaría propiedad y versión y usaría la misma transacción TypeORM para la mutación y el acuse persistente. La entidad AppliedOperation tendría una clave única compuesta por propietario y operationId. Documentar los contratos con OpenAPI/Swagger y aplicar cambios de esquema mediante migraciones.

## Contrato REST propuesto

| Método y ruta | Entrada y respuesta |
|---|---|
| POST /v1/auth/sessions | Credenciales mediante HTTPS. Devuelve sesión de acceso y mecanismo de renovación revocable. |
| POST /v1/sync/changes | Lote acotado de operaciones con UUID, entidad, operación y versión base. Devuelve resultado individual con versión confirmada o conflicto. |
| GET /v1/sync/changes?cursor=… | Página estable del diario del propietario, incluidos borrados lógicos, y siguiente cursor opaco. |
| POST /v1/backups | Solicitud autenticada para generar una copia consistente con manifiesto y versión. |
| POST /v1/backups/{id}/restore | Comprueba propiedad, compatibilidad e integridad y permite confirmar el alcance antes del reemplazo. |

Ejemplo de DTO propuesto para una toma. Validar UUID, versión entera no negativa, valor permitido del desenlace y tamaño del lote mediante el mecanismo de validación de NestJS. Rechazar campos ajenos al contrato. El cliente genera operationId una sola vez.

```ts
type RegistrarResultadoDto = {
  operationId: string
  scheduledDoseId: string
  baseVersion: number
  outcome: 'taken' | 'omitted'
}
```

## Servicio de sincronización

1. Ante un cambio local, guardar mutación y entrada de cola juntas en SQLite. Conservar el mismo identificador al reintentar. El envío puede suspenderse sin bloquear el dispositivo.
2. En el controlador, derivar el propietario de la sesión. En el servicio, consultar cada recurso por UUID **y propietario**, comprobar permisos y buscar la operación previa. Devolver su acuse si la carga coincide. Tratar la reutilización de la clave con contenido distinto como conflicto.
3. Comparar la versión base con la vigente dentro de la transacción. Si coincide, aplicar, incrementar versión y registrar operación y diario. Ante carrera, resolver por restricción única o control de versión, leyendo el resultado confirmado. Un fallo a mitad debe revertir toda esa operación.
4. Con versiones divergentes devolver el conflicto con la mínima información necesaria para comparar. Propuesta ADR-013: conservar ambas intenciones y pedir resolución explícita para resultados de dosis o campos médicos incompatibles. Una toma ya aplicada debe conservar un único movimiento aun si llegan dos UUID de operación distintos.
5. Descargar en orden de cursor, aplicar página y guardar cursor en la misma transacción local. Reanudar tras cortes. Retirar una entrada de la cola solo al confirmar el acuse específico. Para tombstones caducados, prever reconstrucción desde instantánea y conciliación de cambios locales.

## Seguridad y aceptación

Validar DTO y tamaño de solicitudes, gestionar excepciones y documentar respuestas por recurso. Usar HTTPS, hash de contraseñas con sal y algoritmo específico de contraseñas, tokens de acceso de duración limitada, rotación y revocación de sesiones. Mantener secretos fuera del repositorio y tokens móviles en almacenamiento seguro. Auditar actor, operación, hora y resultado con retención definida. Excluir contenido médico y credenciales de logs y errores.

Ensayar restauración con copia cifrada, control de propietario y comprobación de integridad. Probar desconexión tras confirmar en servidor pero antes del acuse, dos dispositivos resolviendo la misma dosis, borrado concurrente con edición y acceso cruzado entre usuarios. Documentar resultados antes de aprobar la política de conflictos. Ver [decisiones](../DECISIONS.md) y [modelo de datos](../database-design/SKILL.md).
