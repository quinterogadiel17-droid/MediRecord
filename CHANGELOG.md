# Changelog

Historial de cambios relevantes de MediRecord, organizado según Keep a Changelog. Al publicar una versión, trasladar los cambios confirmados a una sección con versión semántica, fecha real de publicación y resumen. Conservar las versiones en orden cronológico inverso.

## [Unreleased]

Implementación móvil inicial del 2026-11-23, pendiente de publicación.

### Added

- APK 0.1.0 de prueba interna para ARM64 y x86-64, con firma comprobada e instalación en emulador Android.
- Cliente Android con 14 pantallas, agenda recurrente, perfil y preferencias locales.
- Migración SQLite v1, movimientos de inventario atómicos y recordatorios privados mediante Expo Notifications.
- Ocho capturas verificadas en Android con datos sintéticos, copia y restauración local y elección de zona horaria por horario.
- Pruebas de regresión de persistencia, reintentos, horarios y restauración sobre SQLite real.

- Guía del agente, guía de instalación futura y memoria técnica del proyecto.
- Registro de catorce decisiones sobre arquitectura Android Local-First, persistencia, accesibilidad y extensión remota.
- Skills de interfaz, servicios remotos futuros y diseño relacional, con paleta oficial escrita, modelo ER y reglas transaccionales.
- Backlog con dieciséis épicas, dependencias, riesgos y criterios de aceptación.

### Changed

La guía de instalación y el estado del proyecto reflejan la fase móvil autorizada.

### Fixed

Sin correcciones de producto registradas.

### Removed

Sin retiradas registradas.

### Security

Se desactivó la copia automática Android y se excluyeron permisos de almacenamiento externo. Se verificó que el aviso local muestra texto genérico. La base usa el espacio privado de la aplicación. Quedan pendientes el cifrado adicional de SQLite y la recuperación de claves.

### Deprecated

Sin elementos obsoletos registrados.
