# MediRecord para Android

MediRecord reúne en un dispositivo el perfil personal, medicamentos, tratamientos, agenda de dosis e inventario. Permite consultar y registrar tomas en modo avión. La información permanece en SQLite. No se requiere una cuenta.

## Instalar el APK

[Descargar MediRecord 0.1.0 para Android](entregables/MediRecord-0.2.0-Android.apk). Compilación de prueba autónoma para ARM64 y x86-64, Android 7.0 o superior. Abrir el archivo en el teléfono y conceder el permiso de instalación desde esa fuente si Android lo solicita. El APK inicia con una base vacía y lleva su paquete de JavaScript incorporado. Usa una firma de desarrollo para pruebas internas. Para publicar, generar un AAB con una clave de distribución propia.

SHA-256: `5eb79d73afda78da42ba0febd5ec05e18f3f3540f2a1df701ca503b8eee9733c`.

## Instalar y ejecutar

Usar Node.js 24 LTS (las pruebas usan el módulo integrado node:sqlite), npm, Android SDK 36 y un JDK compatible con Gradle. En Windows, instalar Node con `winget install --id OpenJS.NodeJS.LTS --exact`. Abrir Android Studio para instalar SDK Platform 36, Platform Tools, las herramientas de compilación y un emulador. Para un teléfono, habilitar depuración USB y aceptar su autorización.

Desde la raíz que contiene package.json:

```powershell
$env:ANDROID_HOME = "$env:LOCALAPPDATA/Android/Sdk"
npm ci
npm run typecheck
npm test
npm run android
```

El último comando genera el proyecto nativo, instala la compilación de desarrollo y arranca Metro. En Windows, para una compilación nativa usar una copia en una ruta física corta, por ejemplo `C:\MediRecord`. Mantener proyecto y módulos en la misma unidad. El plugin de configuración limita la longitud de las rutas de objetos de CMake. Para volver a iniciar Metro, usar `npm start`. Con varios dispositivos, `npx expo run:android --device` permite seleccionar uno. La app está configurada como `co.medirecord.mobile`. Las dependencias y versiones exactas están en package-lock.json.

## Primer registro

1. En **Medicamentos**, seleccionar **Agregar medicamento** y guardar nombre, presentación, unidad de inventario y saldo inicial. El vencimiento es opcional.
2. Desde el detalle, abrir **Gestionar tratamientos**, indicar la cantidad por toma, la vigencia, la hora y los días de la semana. Cada tratamiento admite varios horarios.
3. Abrir **Calendario** o **Inicio**. Desde la hora prevista se puede registrar una toma, omitirla o posponer el aviso quince minutos. La hora original se conserva.
4. En **Ajustes → Notificaciones**, activar los recordatorios y conceder el permiso del sistema. La app programa avisos locales con contenido genérico y permite revisar su programación.
5. Consultar **Historial** y **Estadísticas**. El porcentaje compara tomadas con dosis ya exigibles. La semana comienza el lunes. En **Inventario** se registran reposiciones y ajustes con motivo.
6. En **Ajustes**, editar el perfil opcional o cambiar texto, contraste, paleta y tamaño de controles. Los ajustes se guardan en el dispositivo.

## Arquitectura y módulos

| Ruta | Responsabilidad |
|---|---|
| `app/(tabs)/` | Inicio, catálogo, calendario y configuración con navegación inferior. |
| `app/` | Formularios, detalle, tratamientos, horarios, inventario, historial, estadísticas, perfil y preferencias. |
| `src/ui.tsx`, `src/DoseCard.tsx`, `src/ScheduleFields.tsx` | Controles nativos compartidos, actualización y estados accesibles. |
| `src/domain.ts` | Tipos, validación de fechas, cantidades y alertas. |
| `src/data/schema.ts`, `src/data/store.ts` | Migración inicial y operaciones transaccionales en Expo SQLite. |
| `src/reminders.ts` | Permisos, canal Android y conciliación de avisos de Expo Notifications. |
| `tests/` | Pruebas del servicio con SQLite real en base temporal y datos sintéticos. |

React Native, Expo SDK 54, Expo Router y TypeScript componen el cliente Android. El adaptador local inicia `medirecord.db`, activa claves foráneas y aplica la migración v1. Las cantidades se guardan en milésimas de la unidad declarada. Una toma y su consumo se confirman en la misma transacción. NestJS, TypeORM y MySQL siguen previstos únicamente para la futura sincronización.

## Pruebas y compilación

`npm test` ejercita los servicios con SQLite temporal, incluida una copia recuperada. `npm run typecheck` comprueba los tipos. `npm run bundle:android` exporta el paquete JavaScript/Hermes y recursos a dist. Para generar una compilación local con JavaScript incorporado, ejecutar `npx expo run:android --variant release`. La firma de distribución requiere una clave propia.

Para compilar mediante EAS, vincular el proyecto con una cuenta autorizada y configurar las credenciales de firma. Los perfiles de eas.json preparan APK interno y AAB de producción:

```powershell
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile preview
npx eas-cli@latest build --platform android --profile production
```

El APK se verificó con apksigner y se instaló en un emulador Android API 37. Con modo avión activado desde el arranque, se creó un medicamento con 4 unidades, se registró una toma y el saldo pasó a 3. Tras cerrar y relanzar el APK, se recuperó el cumplimiento de 100 %. Las 11 pruebas automatizadas incluyen fechas de vencimiento, zonas horarias, reintentos, restauración y consulta de calendario sobre 25 000 ocurrencias sintéticas.

## Privacidad y límites operativos

- La base está dentro del espacio privado Android. La copia automática Android está desactivada. Ajustes permite guardar y restaurar una copia local consistente. La restauración reemplaza los datos actuales tras confirmación y comprueba versión, integridad y claves foráneas. La app conserva los datos hasta que se borren los datos de la aplicación o se desinstale. No hay respaldo remoto ni autenticación.
- SQLite se utiliza sin SQLCipher. El cifrado adicional con clave de Android Keystore exige resolver recuperación e invalidación de claves antes de usar esta versión con información médica real.
- La app mantiene 35 días de agenda por adelantado y amplía el rango al consultar otro mes. Programa hasta 60 próximos avisos. Reabrirla periódicamente permite reponerlos y conciliar permisos, hora y zona. La entrega depende del sistema y del ahorro de batería.
- Los horarios siguen la hora civil del dispositivo o una zona IANA fija seleccionada para el horario. En cambios de zona se recalculan ocurrencias futuras. En un salto estacional se usa el ajuste de la fecha nativa de Android y se conserva una sola ocurrencia por horario y día.
- El umbral de próximo vencimiento es de 30 días. Cada ficha tiene una fecha. Si existen lotes con vencimientos distintos, registrarlos en fichas separadas. La aplicación registra tratamientos definidos por la persona.
- Funciones implementadas: los módulos móviles descritos arriba. Funciones experimentales expuestas: ninguna. Extensiones futuras: sincronización, respaldo remoto y resolución de conflictos.

## Capturas y referencias visuales

Capturas reales de la aplicación en un emulador Android con datos de prueba. Las cuatro imágenes oficiales mencionadas en el encargo están pendientes de incorporación.

| Vista | Captura |
|---|---|
| Inicio | [Ver captura](docs/capturas/inicio.png) |
| Medicamentos | [Ver captura](docs/capturas/medicamentos.png) |
| Detalle | [Ver captura](docs/capturas/detalle-medicamento.png) |
| Calendario | [Ver captura](docs/capturas/calendario.png) |
| Historial | [Ver captura](docs/capturas/historial.png) |
| Estadísticas | [Ver captura](docs/capturas/estadisticas.png) |
| Configuración | [Ver captura](docs/capturas/configuracion.png) |
| Accesibilidad | [Ver captura](docs/capturas/accesibilidad.png) |

## Solución de problemas

| Síntoma | Qué revisar |
|---|---|
| Android no aparece | Ejecutar adb devices, autorizar USB o iniciar el emulador en Device Manager. |
| Gradle no encuentra el SDK | Configurar ANDROID_HOME y comprobar que Android Studio instaló las herramientas, NDK y CMake solicitados por Gradle. |
| Falta un aviso | Abrir Notificaciones, revisar permiso, canal y ahorro de batería, y pulsar Revisar programación. |
| Saldo insuficiente | Revisar los movimientos en el detalle y conciliar existencias desde Inventario. La transacción fallida conserva la dosis pendiente. |
| Error tras una actualización | Conservar la base original. Probar la migración sobre una copia antes de intervenir. |

## Proyecto, créditos y licencia

Las guías para contribuir están en [AGENTS.md](AGENTS.md), [memoria](PROJECT_MEMORY.md), [decisiones](DECISIONS.md), [backlog y roadmap](BACKLOG.md) e [historial de cambios](CHANGELOG.md). Las especificaciones de interfaz, datos y servidor futuro están en [frontend-design](frontend-design/SKILL.md), [database-design](database-design/SKILL.md) y [backend-development](backend-development/SKILL.md). Los requisitos y la paleta proceden del encargo MediRecord. Autoría nominal y licencia de distribución pendientes.
