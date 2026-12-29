# MediRecord · Backlog y roadmap

Las estimaciones son orientativas en jornadas de una persona. P0 = crítica, P1 = alta, P2 = media, P3 = baja. Estados admitidos: Pendiente, En progreso, En revisión, Bloqueada y Completada. Actualizar dependencias y criterios tras cada funcionalidad importante. Para cerrar una tarea, vincular evidencia reproducible.

## Evidencia de la fase móvil · 2026-11-23

Se comprobó en emulador Android el flujo de alta de medicamento y tratamiento, toma en modo avión con saldo de 12 a 11, lectura del historial, estadística de 100 %, activación de 35 avisos y cancelación de los 35 al desactivar recordatorios. Tras cerrar y relanzar, se conservaron perfil, dosis y preferencias de contraste y escala. Android entregó un aviso local con la app en segundo plano. El texto visible fue «Tienes un recordatorio pendiente.». Las capturas usan datos de prueba. Las pruebas automatizadas ejercitan también reintentos, conservación del historial y restauración de la base. Siguen pendientes las cuatro referencias oficiales, una prueba en teléfono físico con TalkBack y la entrega de avisos bajo las políticas de batería del fabricante.

## Fases

1. Configuración y arquitectura (T01, T02).
2. Base local y perfil (T13, T03).
3. Medicamentos y tratamientos (T04 e inicio de T05).
4. Horarios y notificaciones (T05, T06).
5. Calendario e historial (T07, T09a y T08). Implementar aquí la transacción mínima que protege el saldo.
6. Inventario y vencimientos (T09, T10).
7. Estadísticas (T11).
8. Verificación integral de accesibilidad (T12). Incorporar accesibilidad desde la primera pantalla.
9. Seguridad, pruebas y optimización (T14, T15). Aplicar privacidad desde el diseño del perfil.
10. Preparación para sincronización remota opcional (T16).

El APK firmado para pruebas pasó la instalación con adb y el arranque en modo avión. En esa instalación se guardaron medicamento y tratamiento, se registró una toma (saldo de 4 a 3) y se recuperó el 100 % de cumplimiento tras cerrar y relanzar sin red.

## EPIC-01 · Configuración inicial

**T01 · Inicializar el proyecto Android.** Elegir SDK compatible, fijar dependencias y registrar comandos reproducibles.

| Prioridad | Estado | Dependencias | Estimación |
|---|---|---|---|
| P0 | Completada | — | 2–3 jornadas |

- **Aceptación** — Una copia limpia compila, abre en Android y documenta versiones efectivas.
- **Riesgo** — Incompatibilidad entre módulos.

## EPIC-02 · Diseño de interfaz

**T02 · Cotejar el sistema visual.** Recuperar las cuatro imágenes y validar tokens, tarjetas y navegación inferior.

| Prioridad | Estado | Dependencias | Estimación |
|---|---|---|---|
| P1 | Bloqueada | Cuatro imágenes oficiales | 2–3 jornadas |

- **Aceptación** — Comparación trazable de pantallas con cada referencia y estados legibles.
- **Riesgo** — Fidelidad imposible sin originales.

## EPIC-03 · Perfil del usuario

**T03 · Persistir perfil y preferencias.** Editar campos opcionales, alergias y condiciones con validación.

| Prioridad | Estado | Dependencias | Estimación |
|---|---|---|---|
| P1 | Completada | T13 | 2–3 jornadas |

- **Aceptación** — El perfil sobrevive a cierre y reapertura sin conexión, incluso con campos opcionales vacíos.
- **Riesgo** — Exposición de información sensible.

## EPIC-04 · Gestión de medicamentos

**T04 · Registrar y consultar medicamentos.** Crear, buscar y abrir detalle con unidad, vencimiento y saldo inicial.

| Prioridad | Estado | Dependencias | Estimación |
|---|---|---|---|
| P0 | Completada | T13 | 3–4 jornadas |

- **Aceptación** — Alta atómica y búsqueda offline conservan datos tras reiniciar.
- **Riesgo** — Duplicados o unidades ambiguas.

## EPIC-05 · Tratamientos y horarios

**T05 · Generar ocurrencias.** Guardar vigencia, cantidad y recurrencia y materializar próximas dosis.

| Prioridad | Estado | Dependencias | Estimación |
|---|---|---|---|
| P0 | En revisión | T04 | 4–6 jornadas |

- **Aceptación** — Regenerar dos veces y editar un tratamiento conserva historia y evita duplicados.
- **Riesgo** — Errores de cálculo o de zona horaria.

## EPIC-06 · Recordatorios y notificaciones

**T06 · Conciliar avisos locales.** Programar y reprogramar por ocurrencia con permiso y canal Android.

| Prioridad | Estado | Dependencias | Estimación |
|---|---|---|---|
| P1 | En revisión | T05 | 3–5 jornadas |

- **Aceptación** — Ensayos de permiso denegado, reinicio, cambio de zona y límites de batería conservan dosis y permiten revisar avisos.
- **Riesgo** — Entrega tardía o restricción en segundo plano.

## EPIC-07 · Calendario

**T07 · Consultar por día y mes.** Buscar por límites civiles y representar cada estado con icono y texto.

| Prioridad | Estado | Dependencias | Estimación |
|---|---|---|---|
| P1 | En revisión | T05 | 2–3 jornadas |

- **Aceptación** — Cambiar de mes y seleccionar un día presenta solo sus dosis incluso en un cambio horario.
- **Riesgo** — Intervalos incorrectos.

## EPIC-08 · Historial

**T08 · Registrar y filtrar resultados.** Conectar tomar, omitir y posponer con transacción local e historial filtrable.

| Prioridad | Estado | Dependencias | Estimación |
|---|---|---|---|
| P0 | Completada | T05, T09a | 3–5 jornadas |

- **Aceptación** — Tras doble pulsación o reinicio aparece un único resultado final y el saldo correcto.
- **Riesgo** — Doble registro o pérdida tras cierre.

## EPIC-09 · Inventario

**T09 · Consultar y reponer existencias.** Vincular movimientos a medicamento y mostrar saldos y umbrales.

| Prioridad | Estado | Dependencias | Estimación |
|---|---|---|---|
| P0 | Completada | T09a, T08 | 2–3 jornadas |

- **Aceptación** — Reponer suma una vez, tomar descuenta una vez y omitir o posponer conserva saldo.
- **Riesgo** — Descuento duplicado o saldo negativo.

**T09a · Transacción de consumo.** Implementar el asiento único por toma en SQLite. P0 · Completada · Depende de T04 y T05 · 2–3 jornadas. Aceptación: dos operaciones concurrentes sobre la misma dosis dejan un resultado y un descuento. Un fallo intermedio revierte ambas escrituras. Riesgo: saldo inconsistente.

## EPIC-10 · Vencimientos

**T10 · Mostrar alertas de vencimiento.** Acordar umbral y presentar fecha y estado por medicamento.

| Prioridad | Estado | Dependencias | Estimación |
|---|---|---|---|
| P1 | Completada | T04 | 1–2 jornadas |

- **Aceptación** — Casos de día anterior, mismo día y día posterior producen los estados acordados.
- **Riesgo** — Interpretación errónea del día local.

## EPIC-11 · Estadísticas

**T11 · Calcular cumplimiento.** Validar denominador y agregación semanal y mensual a partir de SQLite.

| Prioridad | Estado | Dependencias | Estimación |
|---|---|---|---|
| P2 | Completada | T08 | 2–3 jornadas |

- **Aceptación** — Un conjunto con tomadas, omitidas, pendientes y futuras coincide con cálculo manual, incluido período vacío.
- **Riesgo** — Porcentaje engañoso.

## EPIC-12 · Accesibilidad

**T12 · Validar recorridos accesibles.** Verificar texto escalable, paletas, botones, contraste y foco TalkBack.

| Prioridad | Estado | Dependencias | Estimación |
|---|---|---|---|
| P1 | En revisión | T02, T08 | 3–4 jornadas |

- **Aceptación** — Completar alta y registro de dosis con TalkBack y fuente grande, distinguiendo estados sin color.
- **Riesgo** — Controles truncados o sin etiqueta.

## EPIC-13 · Base de datos local

**T13 · Migrar y restaurar SQLite.** Implementar esquema, FK, índices y recuperación en copia.

| Prioridad | Estado | Dependencias | Estimación |
|---|---|---|---|
| P0 | En revisión | T01 | 3–5 jornadas |

- **Aceptación** — Migrar desde versión soportada y restaurar una copia conserva filas, relaciones y saldos.
- **Riesgo** — Pérdida de información local.

## EPIC-14 · Seguridad y privacidad

**T14 · Revisar exposición y recuperación.** Evaluar cifrado y claves, retención, exportación y datos visibles fuera de la app.

| Prioridad | Estado | Dependencias | Estimación |
|---|---|---|---|
| P0 | En revisión | T13 | 2–4 jornadas |

- **Aceptación** — Revisión documentada de cifrado y restauración, logs y avisos sin información médica identificable.
- **Riesgo** — Divulgación de datos o pérdida de claves.

## EPIC-15 · Optimización y pruebas

**T15 · Validar núcleo en Android.** Ejecutar pruebas de dominio, integración, rendimiento y flujos offline.

| Prioridad | Estado | Dependencias | Estimación |
|---|---|---|---|
| P1 | En revisión | T06–T12, T14 | 3–5 jornadas |

- **Aceptación** — Registrar resultados en Android físico, latencia de calendario con historial voluminoso y recuperación tras fallo de escritura.
- **Riesgo** — Lentitud o regresiones de integridad.

## EPIC-16 · Sincronización futura

**T16 · Validar diseño remoto.** Evaluar cola, acuses, versiones, conflictos y respaldo con NestJS, TypeORM y MySQL.

| Prioridad | Estado | Dependencias | Estimación |
|---|---|---|---|
| P3 | Pendiente | T15 y autorización formal para desarrollo remoto | 4–6 jornadas |

- **Aceptación** — Probar diseño con reintentos, conflicto de dos dispositivos y servidor caído antes de habilitar sincronización.
- **Riesgo** — Conflictos, duplicación o pérdida remota.
