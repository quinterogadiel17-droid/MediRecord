---
name: frontend-design
description: Diseña y verifica pantallas Android de MediRecord con React Native, Expo Router y TypeScript, incluidos estados de dosis, navegación, accesibilidad y lectura desde SQLite.
---

# Interfaz móvil de MediRecord

Antes de diseñar, localiza las cuatro referencias oficiales. Registra qué imagen respalda cada pantalla y compara el resultado en Android. Mientras falten los originales, usa la paleta prescrita y deja pendiente la comparación de composición, tipografía y espaciado.

## Sistema visual

| Uso | Color |
|---|---|
| Navegación e información | Azul principal #1260A5 |
| Encabezados y texto de alto énfasis | Azul oscuro #102B50 |
| Acciones principales | Verde #219A4A |
| Fondo de confirmación | Verde claro #DDF6E6 |
| Fondo de pantalla y tarjetas | #F3F8FD y #FFFFFF |
| Texto secundario | #53657B |
| Advertencia y error | #F4B942 y #E65353 |

Centraliza tokens en StyleSheet de React Native. Usa tarjetas redondeadas, sombras suaves, espaciado uniforme y una jerarquía de título, contenido y ayuda. Hasta confirmar la tipografía de referencia, utiliza la del sistema con escalado. Comprueba el contraste de cada combinación, especialmente texto sobre verde, amarillo o rojo. Acompaña estados con texto e icono. Evita gradientes que compitan con el contenido.

## Contrato de las pantallas

| Pantalla | Contenido y comportamiento verificables |
|---|---|
| Inicio | Logo MediRecord, saludo, próxima dosis con medicamento, cantidad y hora. Tomar, posponer u omitir mediante el mismo servicio usado por historial. Mostrar alertas de stock y vencimiento y navegación inferior. |
| Medicamentos | Buscar, agregar y abrir el detalle. Cada fila muestra imagen o icono, nombre, presentación, dosis contextualizada, saldo y vencimiento. Si hay varios tratamientos, indicar cuál aporta la dosis. |
| Registro de medicamento | Validar nombre, presentación, unidad, existencia inicial y fecha. Guardar medicamento y movimiento inicial de forma atómica. |
| Detalle de medicamento | Consultar presentación, tratamientos vinculados, saldo y movimientos. Refrescar tras una edición confirmada. |
| Tratamientos | Mostrar vigencia, medicamento y cantidad. Al finalizar, preservar historial y retirar avisos futuros afectados. |
| Horarios | Elegir recurrencia, hora y zona. Previsualizar próximas ocurrencias antes de guardar. |
| Calendario | Navegar por mes, seleccionar día y listar horas con texto, iconos y estado. Distinguir pendientes, pospuestas, tomadas y omitidas. |
| Historial | Filtrar por fechas, medicamento y estado, con orden temporal y opción para limpiar filtros. |
| Estadísticas | Mostrar cumplimiento semanal y mensual, tomadas, omitidas y total registrado. Consultar SQLite y aplicar la definición de la memoria. |
| Perfil | Nombre, nacimiento o edad derivada, peso, altura, género opcional, sangre, alergias, condiciones y notas. Solicitar solo lo pertinente y permitir campos médicos vacíos. |
| Configuración | Acceso a preferencias y confirmación de cambios persistidos. |
| Accesibilidad | Texto escalable, contraste, paletas para daltonismo y tamaño de botones, con vista previa legible. |
| Notificaciones | Diferenciar preferencia local y permiso del sistema, mostrar próxima programación y acceso a ajustes si el permiso está denegado. |
| Inventario | Mostrar unidad y saldo, registrar reposiciones y ajustes con motivo y consultar los movimientos vinculados. |

## Implementación de un flujo

1. Define tipos y parámetros de ruta en Expo Router, pasando el UUID. Lee el estado desde el caso de uso con un hook. Renderiza con View, Text, Pressable, TextInput y listas nativas. Evita elementos HTML y tipos any sin justificación.
2. Modela carga, vacío, error y éxito. Por ejemplo, si aún no hay medicamentos, ofrecer «Agregar medicamento». Ante fallo de escritura, conservar el formulario y permitir reintentar. Confirma operaciones destructivas indicando su efecto sobre recordatorios e historial.
3. Delega el guardado al caso de uso, que confirma en Expo SQLite antes de actualizar el saldo visible. Si falla la programación en Expo Notifications después de guardar, conserva la dosis y muestra que el aviso requiere reprogramación.
4. Comparte tarjetas, filas, mensajes de estado y botones con semántica accesible. Usa listas virtualizadas, consultas por rango y claves estables. Mide antes de memorizar componentes o añadir dependencias.

Ejemplo de control dentro de una pantalla con un caso de uso conectado. El manejador recibe la identidad de la ocurrencia y comunica éxito o error accesible tras resolver la escritura.

```tsx
<Pressable
  accessibilityRole="button"
  accessibilityLabel={`Marcar como tomada la dosis de ${nombre}`}
  accessibilityState={{ disabled: guardando }}
  disabled={guardando}
  onPress={() => registrarToma(dosisId)}
  style={styles.accionPrincipal}
>
  <Text>Marcar como tomada</Text>
</Pressable>
```

El bloqueo visual evita pulsaciones accidentales. La garantía ante reintentos también debe existir en la transacción SQLite. Mantén el orden de foco lógico, el área táctil amplia y el texto adaptable a varias líneas. Respeta reducción de movimiento. Prueba con TalkBack, mayor tamaño del sistema, paletas alternativas y modo avión. Reabre la aplicación y verifica que saldo, calendario y confirmación describan el mismo resultado.
