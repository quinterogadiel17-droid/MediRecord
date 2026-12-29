---
name: database-design
description: Diseña y revisa el modelo relacional, las migraciones SQLite y la integridad de dosis e inventario de MediRecord. Aplica la parte MySQL y TypeORM a la futura sincronización.
---

# Persistencia de MediRecord

Trata SQLite mediante Expo SQLite como fuente principal. Este modelo es una propuesta de diseño para la fase móvil. Antes de escribir DDL, contrasta las unidades de inventario, las recurrencias y los límites de retención con los casos de uso. Reserva MySQL y entidades TypeORM para la extensión autorizada.

## Modelo conceptual y lógico

El perfil agrupa sus datos médicos y medicamentos. Un tratamiento especifica cuánto consumir de un medicamento, el horario expresa recurrencia, la dosis materializa una ocurrencia y el registro conserva su desenlace. El saldo se deriva de movimientos. Los nombres del diagrama identifican entidades lógicas.

```mermaid
erDiagram
  UserProfile ||--o{ MedicalConditions : declara
  UserProfile ||--o{ Allergies : declara
  UserProfile ||--o{ Medications : posee
  UserProfile ||--o| AccessibilitySettings : configura
  UserProfile ||--o| NotificationSettings : configura
  Medications ||--o{ Treatments : integra
  Treatments ||--o{ TreatmentSchedules : programa
  TreatmentSchedules ||--o{ ScheduledDoses : genera
  ScheduledDoses ||--o| DoseRecords : resuelve
  Medications ||--o{ InventoryMovements : contabiliza
  DoseRecords o|--o| InventoryMovements : descuenta
  UserProfile ||--o{ SyncQueue : origina
  UserProfile ||--o| SyncMetadata : conserva
  UserProfile {
    string id PK
    string name
    date birthDate
    int weightGrams
    int heightMm
    string gender
    string bloodType
    string notes
  }
  MedicalConditions {
    string id PK
    string profileId FK
    string name
  }
  Allergies {
    string id PK
    string profileId FK
    string substance
  }
  Medications {
    string id PK
    string profileId FK
    string name
    string presentation
    string stockUnit
    date expiresOn
    int lowStockThreshold
  }
  Treatments {
    string id PK
    string medicationId FK
    date startsOn
    date endsOn
    int quantity
    string status
  }
  TreatmentSchedules {
    string id PK
    string treatmentId FK
    string recurrence
    string localTime
    string zoneId
  }
  ScheduledDoses {
    string id PK
    string scheduleId FK
    string occurrenceKey
    datetime scheduledUtc
    datetime reminderUtc
    int plannedQuantity
    string notificationId
  }
  DoseRecords {
    string id PK
    string scheduledDoseId FK, UK
    string outcome
    datetime recordedUtc
  }
  InventoryMovements {
    string id PK
    string medicationId FK
    string doseRecordId FK, UK
    string reason
    int delta
    datetime createdUtc
  }
  NotificationSettings {
    string profileId PK, FK
    boolean enabled
    string channel
  }
  AccessibilitySettings {
    string profileId PK, FK
    string palette
    boolean highContrast
    float textScale
    string buttonSize
  }
  SyncQueue {
    string operationId PK
    string profileId FK
    string entityId
    string entityType
    int baseVersion
    string operation
    string state
  }
  SyncMetadata {
    string profileId PK, FK
    string cursor
    datetime lastAckUtc
  }
```

## Correspondencia con el esquema móvil v1

El diagrama anterior expresa el modelo lógico, incluidas extensiones futuras. El esquema físico desplegado está en [schema.ts](../src/data/schema.ts). Al cambiarlo, añadir una migración numerada y verificar apertura, copia y restauración.

| Concepto lógico | Representación móvil |
|---|---|
| UserProfile, MedicalConditions, Allergies | `profile` y filas `health_items` clasificadas por tipo y vinculadas al perfil. Peso en kg y altura en cm se conservan como texto decimal validado para edición. |
| Medications, Treatments, TreatmentSchedules | `medicines`, `treatments` y `schedules`. Las cantidades son milésimas enteras de la unidad del medicamento. |
| ScheduledDoses, DoseRecords | `doses` y `records`. Una clave única por horario y día y un resultado único por dosis. La vista `agenda` compone los estados. |
| InventoryMovements | `movements` conserva el delta y el motivo. La vista `stock` suma el saldo. Un trigger rechaza saldo negativo. |
| NotificationSettings, AccessibilitySettings | Una fila de `preferences` para la instalación de perfil único. El identificador del aviso Android deriva del UUID de la dosis. |
| SyncQueue, SyncMetadata | Extensiones remotas pendientes, fuera de la migración v1. |

El vencimiento opcional y la fecha de fin abierta se representan mediante cadena vacía, al igual que los campos de perfil sin completar. El único valor NULL operativo para la hora es el aviso aplazado ausente. Una reposición carece de registro de toma vinculado. Los instantes se guardan como enteros de época Unix en milisegundos. El snapshot local usa la API de copia de SQLite, comprueba la versión y la integridad antes de restaurar y se elimina con la instalación.

## Diccionario y representación física propuesta

| Entidad | Significado y restricciones |
|---|---|
| UserProfile | UUID estable. Nacimiento opcional, edad derivada al consultar. Peso y altura opcionales, positivos y con unidad fija. Género sin especificar y notas opcionales. |
| MedicalConditions / Allergies | Una fila por condición o sustancia del perfil. Validar contenido y detectar duplicados dentro del perfil. |
| Medications | Presentación y unidad explícitas. La fecha de vencimiento es un día civil. Si se manejan lotes con fechas distintas, ampliar el modelo antes de mezclarlos. |
| Treatments | Un medicamento por tratamiento en esta propuesta. Cantidad positiva expresada en subunidades enteras acordadas. Fin nulo significa abierto, fin anterior al inicio es inválido. |
| TreatmentSchedules | Definir recurrencias admitidas, hora civil y zona IANA. Versionar o sustituir horarios editados para preservar ocurrencias pasadas. |
| ScheduledDoses | Clave de ocurrencia estable y única por horario. Conservar cantidad e instante originales. Un nuevo aviso puede cambiar de hora sin cambiar esa clave. |
| DoseRecords | Como máximo un resultado final por dosis, tomada u omitida. La ausencia de resultado representa una dosis pendiente, incluso si tiene un aviso aplazado. |
| InventoryMovements | Alta inicial, reposición, consumo o ajuste con motivo. Cantidad entera con signo en la misma unidad del medicamento. Vincular el consumo a un único registro de toma. |
| NotificationSettings / AccessibilitySettings | Máximo una fila por perfil en cada tabla. El permiso efectivo de Android se consulta además de la preferencia guardada. |
| SyncQueue / SyncMetadata | Solo para la fase remota. Operación UUID, entidad y versión base identifican el cambio. Cursor opaco por perfil y dispositivo local. |

En SQLite usar TEXT para UUID y fechas ISO, UTC normalizado de ancho fijo para instantes, INTEGER para cantidades y booleanos con CHECK. Distinguir el cero de un dato desconocido (NULL). Usar NOT NULL para claves y campos requeridos, índices en FK y restricciones UNIQUE. Habilitar claves foráneas en cada conexión. Restringir el borrado de registros con historia. En datos sincronizables prever createdAt, updatedAt, versión y deletedAt, con estado de envío en la cola. Tipar equivalencias MySQL y fechas UTC en la fase remota.

## Transacciones y consultas

Al marcar «Tomada», abrir una transacción de escritura, leer resultado y saldo, insertar el resultado e insertar exactamente un movimiento negativo para la cantidad congelada en la ocurrencia. Confirmar ambas escrituras juntas. Ante una repetición idéntica, devolver el resultado existente. Si difiere el desenlace, devolver conflicto. Si falta saldo, revertir y permitir conciliar existencias mediante un movimiento justificado. Omitir o posponer conserva el saldo. Validar que el medicamento del movimiento corresponda al tratamiento.

Ejemplo de índices físicos para la futura migración, suponiendo tablas y columnas en snake_case:

```sql
CREATE UNIQUE INDEX uq_occurrence ON scheduled_doses(schedule_id, occurrence_key);
CREATE UNIQUE INDEX uq_record ON dose_records(scheduled_dose_id);
CREATE UNIQUE INDEX uq_consumption ON inventory_movements(dose_record_id)
  WHERE dose_record_id IS NOT NULL;
CREATE INDEX ix_calendar ON scheduled_doses(scheduled_utc);
CREATE INDEX ix_stock ON inventory_movements(medication_id);
```

Para un día civil, convertir ambos límites a UTC y consultar el intervalo semiabierto con parámetros. Usar LEFT JOIN al resultado para incluir pendientes. Para saldo usar COALESCE(SUM(delta), 0) filtrado por medicamento. Revisar el plan con EXPLAIN QUERY PLAN y datos de prueba representativos. Para futuros cambios horarios, definir con producto qué hacer con horas inexistentes o repetidas y verificar que la clave no genere tomas duplicadas.

## Migraciones, respaldo y restauración

1. Entregar modelo conceptual, diccionario lógico y esquema físico con PK, FK, índices, consultas parametrizadas y scripts SQL versionados. Mantener este diagrama alineado con las migraciones reales.
2. Leer PRAGMA user_version al abrir. Migrar secuencialmente en transacción y avanzar la versión solo al confirmar. Probar desde cada versión soportada con datos conservados y ejecutar foreign_key_check e integrity_check.
3. Antes de cambios destructivos, ensayar una copia consistente con la base cerrada y WAL consolidado o con una API de respaldo compatible. Restaurar primero en ubicación temporal, verificar integridad, versión, conteos, saldos y lectura del historial. Conservar el original hasta verificar el reemplazo.
4. Definir quién puede exportar, cifrado, custodia de claves, retención y eliminación de copias. Evitar datos médicos en diagnósticos y realizar ensayos con datos sintéticos.
5. En la fase remota, entregar entidades TypeORM y migraciones revisadas para MySQL. Confirmar autorización por propietario. Aplicar operaciones de forma idempotente, conservar tombstones según política y avanzar el cursor solo tras persistir los cambios. Revisar conflictos según [ADR-013](../DECISIONS.md).
