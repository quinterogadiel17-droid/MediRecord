# MediRecord · Registro de decisiones

Las decisiones aceptadas recogen requisitos del encargo. La fecha indica su registro documental. Una sustitución conserva el ADR anterior, cambia su estado a «Sustituida» y enlaza el nuevo identificador. La aprobación tecnológica para una fase futura no autoriza su implementación.

## ADR-001 · Android como plataforma inicial

Fecha de registro: 2026-11-23 · Estado: Aceptada para el diseño.

- **Contexto** — El encargo prioriza Android.
- **Problema** — Concentrar las pruebas de permisos y recordatorios.
- **Decisión** — Entregar primero para Android.
- **Alternativas consideradas** — Lanzamiento simultáneo en iOS.
- **Justificación** — Reduce la matriz inicial de dispositivos.
- **Consecuencias** — iOS queda fuera de la primera validación.
- **Impacto técnico** — Probar en emulador y teléfono físico.

## ADR-002 · React Native y Expo

Fecha de registro: 2026-11-23 · Estado: Aceptada para el diseño.

- **Contexto** — La interfaz requiere controles nativos y capacidades del dispositivo.
- **Problema** — Integrar persistencia y avisos con una base mantenible.
- **Decisión** — Usar React Native con Expo.
- **Alternativas consideradas** — Android nativo con Kotlin.
- **Justificación** — Expo integra los módulos elegidos.
- **Consecuencias** — Las actualizaciones dependen de compatibilidad entre módulos.
- **Impacto técnico** — Fijar SDK y dependencias al inicializar.

## ADR-003 · TypeScript

Fecha de registro: 2026-11-23 · Estado: Aceptada para el diseño.

- **Contexto** — Servicios y vistas comparten estados de dosis.
- **Problema** — Evitar interpretaciones divergentes.
- **Decisión** — Tipar modelos y contratos en TypeScript.
- **Alternativas consideradas** — JavaScript sin tipos estáticos.
- **Justificación** — Las uniones discriminadas permiten cubrir estados.
- **Consecuencias** — Los datos externos requieren validación adicional.
- **Impacto técnico** — Comprobar tipos y validar al leer formularios.

## ADR-004 · Expo Router

Fecha de registro: 2026-11-23 · Estado: Aceptada para el diseño.

- **Contexto** — Habrá navegación entre listas, detalle y calendario.
- **Problema** — Mantener destinos estables.
- **Decisión** — Adoptar rutas por archivos.
- **Alternativas consideradas** — Configurar manualmente un árbol de navegación.
- **Justificación** — Encaja con la arquitectura Expo solicitada.
- **Consecuencias** — Las rutas pasan a ser contratos.
- **Impacto técnico** — Pasar identificadores y recargar desde SQLite.

## ADR-005 · SQLite como almacenamiento principal

Fecha de registro: 2026-11-23 · Estado: Aceptada para el diseño.

- **Contexto** — El historial tiene relaciones y escrituras dependientes.
- **Problema** — Preservar inventario y cumplimiento de forma atómica.
- **Decisión** — Persistir en SQLite mediante Expo SQLite.
- **Alternativas consideradas** — Archivos JSON y pares clave-valor.
- **Justificación** — Las transacciones e índices cubren el acceso local.
- **Consecuencias** — Se requieren migraciones y restauración.
- **Impacto técnico** — Activar claves foráneas por conexión.

## ADR-006 · Arquitectura Local-First

Fecha de registro: 2026-11-23 · Estado: Aceptada para el diseño.

- **Contexto** — La persona puede perder la conexión durante una toma.
- **Problema** — Conservar la operación completa en modo avión.
- **Decisión** — Leer y confirmar cambios en SQLite.
- **Alternativas consideradas** — Confirmación obligatoria del servidor.
- **Justificación** — El teléfono conserva la continuidad del registro.
- **Consecuencias** — La sincronización posterior deberá conciliar cambios.
- **Impacto técnico** — Probar arranque y uso sin red ni cuenta.

## ADR-007 · Recordatorios locales

Fecha de registro: 2026-11-23 · Estado: Aceptada para el diseño.

- **Contexto** — Una alarma debe poder programarse sin red.
- **Problema** — Conservar la relación entre aviso y ocurrencia.
- **Decisión** — Usar Expo Notifications con permisos y conciliación.
- **Alternativas consideradas** — Push remoto y temporizadores de pantalla.
- **Justificación** — Los avisos locales pueden quedar programados fuera de la vista.
- **Consecuencias** — Android puede retrasar o bloquear entregas.
- **Impacto técnico** — Persistir identificadores y reprogramar tras cambios.

## ADR-008 · Separación de responsabilidades

Fecha de registro: 2026-11-23 · Estado: Aceptada para el diseño.

- **Contexto** — Una toma afecta varias tablas y pantallas.
- **Problema** — Evitar que cada vista gestione inventario.
- **Decisión** — Separar interfaz, casos de uso y repositorios.
- **Alternativas consideradas** — Consultas SQL y efectos directamente en pantallas.
- **Justificación** — Una transacción común protege todos los puntos de entrada.
- **Consecuencias** — Se mantienen contratos entre capas.
- **Impacto técnico** — Probar el caso de uso desde UI y acción de aviso.

## ADR-009 · Sistema de diseño oficial

Fecha de registro: 2026-11-23 · Estado: Aceptada para el diseño.

- **Contexto** — El encargo define cuatro referencias y una paleta.
- **Problema** — Mantener coherencia entre módulos.
- **Decisión** — Usar la paleta y contrastar las pantallas con las cuatro imágenes cuando estén disponibles.
- **Alternativas consideradas** — Estilo independiente por pantalla.
- **Justificación** — La identidad es requisito del producto.
- **Consecuencias** — La validación visual espera los originales.
- **Impacto técnico** — Centralizar tokens y estados en controles reutilizables.

## ADR-010 · Accesibilidad

Fecha de registro: 2026-11-23 · Estado: Aceptada para el diseño.

- **Contexto** — Las personas pueden usar lectura de pantalla o texto grande.
- **Problema** — Comunicar estados con distintos canales.
- **Decisión** — Diseñar con TalkBack, texto escalable, contraste y símbolos.
- **Alternativas consideradas** — Adaptación posterior al lanzamiento.
- **Justificación** — El flujo de registro debe ser accesible desde su primera versión.
- **Consecuencias** — Las pruebas incluyen ajustes del sistema.
- **Impacto técnico** — Verificar foco, etiquetas y controles con texto ampliado.

## ADR-011 · Protección de datos personales y médicos

Fecha de registro: 2026-11-23 · Estado: Aceptada para el diseño.

- **Contexto** — El dispositivo almacena información sensible.
- **Problema** — Reducir exposición y facilitar recuperación segura.
- **Decisión** — Minimizar campos, restringir logs y evaluar cifrado local y claves.
- **Alternativas consideradas** — Telemetría con registros completos.
- **Justificación** — El núcleo funciona sin divulgar el historial.
- **Consecuencias** — Cifrado y respaldo requieren decisión de recuperación.
- **Impacto técnico** — Inspeccionar logs, notificaciones y copias antes de distribuir.

## ADR-012 · Extensión remota opcional

Fecha de registro: 2026-11-23 · Estado: Aceptada para el diseño.

- **Contexto** — Puede surgir la necesidad de respaldo multidispositivo.
- **Problema** — Preparar identificadores sin desplegar infraestructura.
- **Decisión** — Reservar NestJS, TypeORM y MySQL para una fase futura autorizada.
- **Alternativas consideradas** — Backend obligatorio desde la primera versión.
- **Justificación** — Protege el alcance offline.
- **Consecuencias** — La primera entrega carece de cuenta y servidor.
- **Impacto técnico** — Ubicar el futuro adaptador fuera del flujo crítico.

## ADR-013 · Conflictos de sincronización

Fecha de registro: 2026-11-23 · Estado: Propuesta para evaluación futura.

- **Contexto** — Dos dispositivos podrían modificar el mismo registro.
- **Problema** — Evitar pérdida silenciosa y descuentos repetidos.
- **Decisión** — Proponer UUID, versión base, operaciones idempotentes y resolución explícita.
- **Alternativas consideradas** — Última escritura gana por reloj del teléfono.
- **Justificación** — El reloj local puede estar desajustado.
- **Consecuencias** — Los conflictos médicos requieren revisión y pueden quedar pendientes.
- **Impacto técnico** — Validar reintentos, tombstones y cursores antes de aprobar.

## ADR-014 · Estrategia de pruebas

Fecha de registro: 2026-11-23 · Estado: Aceptada para el diseño.

- **Contexto** — La corrección depende de datos, tiempo y Android.
- **Problema** — Detectar regresiones entre capas.
- **Decisión** — Combinar pruebas de dominio, SQLite real y recorridos Android sin red.
- **Alternativas consideradas** — Cubrir solo capturas de interfaz.
- **Justificación** — Permite verificar atomicidad y comportamiento del sistema.
- **Consecuencias** — Se necesitan datos sintéticos y una matriz de dispositivos.
- **Impacto técnico** — Definir runner al crear el proyecto y conservar resultados.

## ADR-015 · Agenda local, cantidades y respaldos de la fase móvil

Fecha de registro: 2026-11-23 · Estado: aceptada para la implementación inicial.

- **Contexto.** La fase móvil autorizada concreta decisiones que la especificación dejó abiertas.
- **Problema.** Una dosis fraccionaria, un cambio de hora o una restauración parcial pueden alterar el saldo o duplicar una toma.
- **Decisión.** Mantener cantidades enteras en milésimas, actualizar saldo mediante movimientos en la misma transacción del resultado y materializar cada horario una vez por día civil. Los horarios pueden seguir la zona del dispositivo o usar una zona IANA fija. Conservar el historial al sustituir horarios. Permitir respaldos manuales dentro del espacio privado mediante la API de copia de SQLite.
- **Alternativas consideradas.** Aritmética binaria en coma flotante, disparar la lógica de toma al recibir una alarma, y copiar directamente solo el archivo principal con WAL activo.
- **Justificación.** Las operaciones transaccionales y la clave única por ocurrencia permiten reintentar operaciones. Separar alarma y resultado conserva la intención registrada por el usuario.
- **Consecuencias.** El calendario se amplía bajo demanda y al abrir la aplicación. Se concilian hasta 60 avisos. La copia local comparte el ciclo de vida de la instalación. La restauración requiere confirmación.
- **Impacto técnico.** La v1 usa SQLite privado y desactiva el respaldo automático Android. SQLCipher queda pendiente hasta definir custodia, recuperación y eliminación de claves. Las pruebas cubren fracciones, concurrencia, saldo insuficiente, zonas con cambio estacional y restauración.

