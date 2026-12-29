
# MediRecord · Instrucciones del proyecto

El agente principal coordina el trabajo, conserva el conocimiento del proyecto y verifica cada entrega. Esta guía rige el árbol completo. El alcance actual incluye la aplicación móvil Android. El backend permanece reservado para una fase futura.

## Antes de cambiar archivos

1. Inspecciona la estructura, el estado de los archivos y, cuando existan, los manifiestos y las pruebas. Identifica módulos, consumidores y datos existentes que puedan verse afectados.
2. Lee [PROJECT_MEMORY.md](PROJECT_MEMORY.md) y las decisiones aplicables en [DECISIONS.md](DECISIONS.md). Selecciona la tarea y revisa dependencias en [BACKLOG.md](BACKLOG.md).
3. Para pantallas consulta [frontend-design](frontend-design/SKILL.md), para persistencia [database-design](database-design/SKILL.md) y para trabajo remoto futuro [backend-development](backend-development/SKILL.md).
4. Propón una solución verificable. Explica efectos sobre navegación, datos previos, recordatorios y funcionamiento sin conexión cuando correspondan. Reutiliza lo existente y justifica cualquier tecnología nueva.

## Desarrollo

- Usa TypeScript, nombres descriptivos y módulos pequeños con responsabilidades claras. Aplica SOLID cuando simplifique el cambio. Comparte componentes y validaciones que tengan el mismo comportamiento.
- Separa pantallas, casos de uso y repositorios. Valida entradas en el límite del servicio y protege invariantes en SQLite. Mantén tipos, migraciones y consultas alineados.
- SQLite sostiene medicamentos, tratamientos, calendario, historial e inventario aun en modo avión. Una avería de la futura extensión NestJS/MySQL debe permitir seguir trabajando en el dispositivo.
- Cada acción visible debe completar su operación real o indicar por qué está deshabilitada. Muestra éxito tras confirmar la persistencia. Preserva funciones existentes salvo autorización para retirarlas. Reserva datos sintéticos para pruebas.
- Protege los datos personales y médicos. Excluye secretos, contraseñas en claro y datos de salud de los registros técnicos. Evalúa cifrado local y recuperación de claves antes de incorporar datos reales. Si se incorpora autenticación, usa almacenamiento seguro para credenciales. MediRecord sirve para organizar registros personales y recordatorios.
- Programa recordatorios locales con Expo Notifications. Comprueba permisos, canal, restricciones de batería y reprogramación tras reinicio, edición o cambio horario. La entrega exacta depende de Android.
- Sigue las cuatro referencias oficiales y la paleta de la skill de interfaz. Comprueba carga, vacío, error recuperable y éxito en cada pantalla. Verifica TalkBack, escalado, contraste, daltonismo, objetivos táctiles y símbolos acompañados de texto.

## Al cerrar la tarea

Ejecuta las comprobaciones pertinentes, corrige regresiones y contrasta los resultados con los criterios de aceptación. Actualiza memoria, decisiones y backlog afectados y registra cambios relevantes en [CHANGELOG.md](CHANGELOG.md). Entrega objetivo, archivos creados y modificados, funcionalidades implementadas, pruebas y resultados, problemas y pendientes. Distingue la interfaz, la persistencia y el flujo probado de extremo a extremo.
