# App Del Guardia Rondines — Requerimientos

> App móvil (teléfono Android/iOS) con extensión a **smartwatch** para el guardia de seguridad.
> Consume el API descrito en `docs/BACKEND_RONDINES.md` (Fase 3: prefijo `/sentinelAPI/app`; Fase 4: reloj).
> Fuente de requisitos: `Rondines_2025-10-22_2.pdf`.
> **Objetivo de homologación:** que la app se vea y se comporte como el panel web (mismos colores, letras, iconos, textos y validaciones).

---

## 1. Identidad Visual (Homologación Con El Panel)

### 1.1 Colores

**Marca**

| Token | Hex | Uso |
|---|---|---|
| Vino | `#681330` | Color principal: botones primarios, encabezados, iconos activos. |
| Vino 2 | `#8c1c43` | Degradados y estados presionados. |
| Vino 3 | `#b3264f` | Acentos, anillos de progreso, bordes activos. |
| Vino Claro | `#e0587f` | Texto e iconos de marca **sobre fondo oscuro** (legibilidad). |
| Degradado De Marca | `linear-gradient(135deg, #4a0d22 0%, #681330 45%, #b3264f 100%)` | Botón principal, cabeceras, iconos destacados. |
| Cian De Acento | `#22d3ee` | Detalles secundarios, brillos de fondo. |

**Tema oscuro (por defecto)**

| Token | Hex |
|---|---|
| Fondo | `#141a21` |
| Superficie (tarjetas) | `#1c252e` |
| Superficie 2 (campos) | `#232e39` |
| Superficie 3 | `#2c3946` |
| Borde | `rgba(255,255,255,.08)` |
| Borde Fuerte | `rgba(255,255,255,.16)` |
| Texto | `#eef1f4` |
| Texto 2 | `#aab4bf` |
| Texto Tenue | `#7a8794` |

**Tema claro**

| Token | Hex |
|---|---|
| Fondo | `#f4f5f7` |
| Superficie | `#ffffff` |
| Superficie 2 | `#f1f3f5` |
| Superficie 3 | `#e5e9ed` |
| Borde | `rgba(28,37,46,.10)` |
| Texto | `#1c252e` |
| Texto 2 | `#4a5662` |
| Texto Tenue | `#7d8893` |

**Estados (iguales en ambos temas)**

| Estado | Hex | Uso |
|---|---|---|
| Éxito / Activo / Guardar | `#10b981` → `#059669` | Botón Guardar, punto registrado, "Listo". |
| Peligro / Cancelar / Inactivo | `#ef4444` → `#dc2626` | Botón Cancelar, errores, pánico, cerrar sesión. |
| Advertencia / Pendiente | `#f59e0b` → `#d97706` | Pendientes, retrasos, editar. |
| Información | `#0ea5e9` | Consultar, imágenes, avisos. |
| Especial | `#a855f7` | Evaluar, app/reloj. |
| Neutro | `#64748b` | Sin estado. |

**Etiquetas de estado (chips):**
- Relleno degradado del color del estado, texto blanco y radio de 10 px.
- Llevan un punto blanco que late en los estados activos.
- Nunca usar brillo blanco encima del texto.

### 1.2 Tipografía

| Elemento | Fuente | Peso | Tamaño |
|---|---|---|---|
| General | **Plus Jakarta Sans** (respaldo: Poppins, sans-serif del sistema) | 400 | 14–15 px |
| Títulos De Pantalla | Plus Jakarta Sans | 500 | 22–26 px |
| Títulos De Tarjeta | Plus Jakarta Sans | 500 | 16–18 px |
| Etiquetas De Campo | Plus Jakarta Sans | 500 | 12 px, color Texto Tenue |
| Texto De Ayuda / Error | Plus Jakarta Sans | 400 | 12–12.5 px |
| Botones | Plus Jakarta Sans | 400–500 | 15 px |
| Iconos | **Material Icons** (ligaduras en minúscula, ej. `check_circle`) y **Tabler Icons** en catálogos | — | 18–24 px |

**Reglas obligatorias de texto (igual que el panel):**
- **Nada en negritas pesadas.** Máximo peso 500; el texto normal va en 400.
- **Nada en mayúsculas completas.** No usar `uppercase` ni escribir en mayúsculas sostenidas; las siglas reales (RFC, CURP, NFC, GPS, PDF) sí van en mayúsculas.
- **Title Case escrito en el texto**: títulos, etiquetas, botones, menús y alertas con Cada Palabra En Mayúscula Inicial ("Iniciar Rondín", "Reportar Incidencia"). Se escribe así en el texto, no se transforma por estilo.
- Mensajes y descripciones en español, en oración normal ("Escribe el nombre.").

### 1.3 Forma Y Movimiento

| Elemento | Valor |
|---|---|
| Radio chico / normal / grande | 10 / 16 / 24 px; píldoras 999 px |
| Campo de captura | Caja de 66 px de alto mínimo, radio 18 px, fondo Superficie 2, icono en mosaico de 42 px a la izquierda (radio 13 px, color vino al 13 %), etiqueta arriba del valor. Al enfocar: borde vino y halo. Al ser válido: palomita verde `check_circle`. Si es inválido: borde rojo, sacudida corta y mensaje rojo debajo. |
| Botón principal | 50 px de alto, radio 12 px, degradado; Guardar verde y Cancelar rojo, **siempre en la misma fila, mitad y mitad**. |
| Tarjetas | Radio 18–24 px, borde sutil, sombra profunda suave. |
| Animaciones | Entrada de abajo hacia arriba (≈0.4 s, `cubic-bezier(.2,.8,.2,1)`), elementos de lista escalonados ≈40 ms. Respetar "reducir movimiento" del sistema. |
| Alertas | Tarjeta oscura con franja superior del color del tipo (éxito verde, error rojo, advertencia ámbar, info azul, pregunta morado) y resplandor detrás del icono. |
| Imagen De Usuario Sin Foto | `https://nextspring.s3.us-east-1.amazonaws.com/Imagenes/user.png` (si llega `null`, `''` o `' '`). |

### 1.4 Patrones Compartidos Con El Panel

- **Alerta de campos faltantes:** al guardar con datos incompletos, mostrar una lista numerada de los campos que faltan, con icono y sección. Al tocar uno, la app lleva al campo y lo resalta.
- **Resumen con avance:** en formularios largos, mostrar un anillo de porcentaje, segmentos por paso y chips de "lo que falta"; con todo lleno, "Todo Listo Para Guardar".
- **"Sin Registro":** valor vacío en listas y detalles, en texto tenue.
- **Cierre por inactividad:** aviso a los 15 min sin uso con cuenta regresiva ("Seguir Conectado" / "Cerrar Sesión").

---

## 2. Requerimientos Generales

| # | Requerimiento |
|---|---|
| G1 | Android 10+ e iOS 15+; orientación vertical; tema oscuro por defecto con opción a claro. |
| G2 | Inicio de sesión con el **usuario del sistema** (correo + contraseña). Solo entran usuarios ligados a un guardia activo en Personal De Seguridad. |
| G3 | Un dispositivo activo por guardia; registro del dispositivo (id, modelo, versión de la app). |
| G4 | **Funciona sin señal.** Todo registro se guarda localmente con `uuid` y hora del dispositivo, y se sincroniza al volver la conexión (`POST /app/sync`). Indicador visible de "Pendientes Por Enviar". |
| G5 | GPS en primer y segundo plano durante el turno. Envío de posiciones en lote cada 5–15 s, más batería del dispositivo. |
| G6 | Lectura **NFC** de puntos de control (UID hex). Alternativa: QR o registro manual con justificación si el punto lo permite. |
| G7 | Notificaciones push: rondín asignado o reprogramado, alertas, mensajes del supervisor. |
| G8 | Botón de **pánico** accesible desde cualquier pantalla del turno: mantener presionado 2 s y confirmar con vibración. |
| G9 | Bitácora local de acciones, para soporte. |
| G10 | Textos, colores y validaciones homologados con el panel (sección 1). |

---

## 3. Módulos Y Vistas

### 3.1 Acceso

| Vista | Contenido |
|---|---|
| Bienvenida | Logo Rondines con fondo degradado vino sobre carbón. |
| Iniciar Sesión | Correo, contraseña con botón de ver, "¿Olvidaste Tu Contraseña?". Botón Iniciar Sesión (degradado vino). |
| Recuperar Contraseña | Correo → código → nueva contraseña con **panel de fortaleza**: 4 reglas visibles (mayúscula y minúscula, un número, un símbolo, de 7 a 15 caracteres), barra de 4 segmentos y nivel (Muy Débil a Segura), más "Ambas Contraseñas Coinciden". |
| Permisos Del Sistema | Asistente que pide ubicación (siempre), NFC, cámara, micrófono y notificaciones, explicando para qué sirve cada uno. |

### 3.2 Turno

| Vista | Contenido |
|---|---|
| Iniciar Turno | Datos del guardia (foto, nombre, CUIP, turno, zona) y hora de entrada con tolerancia. Incluye **validación biométrica facial**: cámara frontal con guía de rostro; la selfie se compara con su foto registrada. Si coincide sigue; si no, puede reintentar 2 veces y después se notifica al supervisor. También toma la ubicación. Botón **Iniciar Turno**. |
| Recibir Turno | Al iniciar, se muestra la **Entrega De Turno** del guardia saliente: novedades, pendientes, equipo entregado e incidencias abiertas. Botones **Recibir** o **Recibir Con Observaciones** (pide comentario). |
| Inicio Del Turno (Tablero) | Saludo, estado (En Servicio), reloj del turno, rondines del día con avance, próximo rondín, accesos directos (Reportar Incidencia, Registrar Acceso, Mensajes con su contador, Pánico) y pendientes por sincronizar. |
| Finalizar Turno | Resumen del día (rondines, puntos, incidencias, accesos y horas) y el formulario de **Entrega De Turno** para el relevo (sección 4.7). Confirmación. |

### 3.3 Rondines

| Vista | Contenido |
|---|---|
| Mis Rondines | Lista del día con ruta, zona, horario, estado (Asignado, Pendiente, En Curso, Finalizado, Cancelado) y avance de puntos. |
| Detalle Del Rondín | Mapa con la ruta y los puntos numerados; línea de tiempo de puntos con su estado (pendiente, registrado, inválido) y ventana de tiempo. Botón **Iniciar Rondín**. |
| Rondín En Curso | Punto siguiente destacado, distancia y tiempo, botón **Registrar Punto** (abre NFC), registro manual si aplica, cronómetro y avance. Botón **Finalizar Rondín**. |
| Registro De Punto | Lectura NFC con animación de acercar el teléfono, después validación (NFC + GPS dentro del radio + tiempo). Resultado: "Punto Registrado" (verde) o "Registro Inválido" con motivo (rojo). |
| Historial De Rondines | Rondines pasados con cumplimiento y duración. |

### 3.4 Incidencias

| Vista | Contenido |
|---|---|
| Reportar Incidencia | Formulario por pasos (sección 4.2) con evidencias: foto, video, nota de voz. |
| Mis Incidencias | Lista con tipo, nivel de riesgo (chip de color), estado y fecha; detalle con seguimiento del supervisor. |

### 3.5 Control De Accesos (Caseta)

| Vista | Contenido |
|---|---|
| Registrar Acceso | Formulario (sección 4.3); opción de foto de identificación o placa. Arriba, un buscador de **Visitantes Frecuentes**: al elegir uno se llenan sus datos y solo se confirma Entrada o Salida. **Siempre queda registro**, aunque sea frecuente. |
| Accesos Del Día | Entradas y salidas con filtros por tipo; marcar salida de quien entró. |

### 3.5.1 Mensajes

| Vista | Contenido |
|---|---|
| Mensajes | Conversación con su supervisor y avisos generales. Las burbujas propias van en degradado vino y las recibidas en Superficie, con palomitas de enviado y leído. Los mensajes urgentes llevan una etiqueta roja y suenan y vibran aunque la app esté en segundo plano. |
| Respuestas Rápidas | "Enterado", "En Camino", "Rondín Iniciado", "Sin Novedad", "Necesito Apoyo". |

### 3.6 Pánico Y Alertas

| Vista | Contenido |
|---|---|
| Pánico | Pantalla roja de confirmación, envío inmediato de ubicación y estado "Ayuda En Camino". Puede llevar audio, según el reloj. |
| Avisos | Alertas y mensajes del supervisor (punto omitido, fuera de tiempo, reasignación). |

### 3.7 Perfil

| Vista | Contenido |
|---|---|
| Mi Perfil | Foto (o imagen por defecto), nombre, correo, teléfono, rol, CUIP, número de empleado, sucursal, turno y zona. Cambiar contraseña (mismo panel de fortaleza), tema claro u oscuro, cerrar sesión. |

### 3.8 Smartwatch

| Vista | Contenido |
|---|---|
| Esfera Rondines | Hora del turno, rondín actual y avance. |
| Registrar Punto | NFC desde el reloj con vibración de confirmación. |
| SOS | Botón físico o en pantalla; envía posición y evento. |
| Estado | Batería, señal, GPS. |
| Eventos automáticos | Caída, entrada y salida de geocerca, sin movimiento. |

---

## 4. Formularios

Todos con el diseño de campo de la sección 1.3, el campo obligatorio marcado con `*`, la validación al guardar con la alerta de faltantes, y Guardar (verde) y Cancelar (rojo) en fila.

### 4.1 Iniciar Sesión

| Campo | Tipo | Validación |
|---|---|---|
| Correo * | Correo | Formato de correo. |
| Contraseña * | Contraseña con ver/ocultar | Obligatoria. |

### 4.2 Reportar Incidencia (3 pasos)

| Paso | Campo | Tipo | Validación |
|---|---|---|---|
| 1 · Qué Pasó | Tipo * | Opciones: Robo, Intrusión, Falla De Equipo, Accidente, Incidente Menor (puerta abierta, luces encendidas…), Otro | Obligatorio. |
| | Nivel De Riesgo * | Botones: Bajo (verde), Medio (ámbar), Alto (rojo), Crítico (rojo intenso) | Obligatorio. Alto y Crítico generan alerta inmediata. |
| | Descripción * | Texto largo | Mínimo 10 caracteres. |
| 2 · Dónde Y Cuándo | Zona * | Texto (prellenado con la zona del guardia) | Obligatorio. |
| | Fecha Y Hora * | Fecha y hora (prellenado con ahora) | No mayor a la hora actual. |
| | Ubicación | GPS automático; se puede ajustar en mapa | Opcional. |
| | Rondín | Prellenado si hay uno en curso | Opcional. |
| 3 · Evidencias | Fotos, video, nota de voz | Cámara, galería, grabadora | Opcional; máximo 10 archivos y 50 MB en total. |

### 4.3 Registrar Acceso

| Campo | Tipo | Validación |
|---|---|---|
| Tipo * | Visitante, Vehículo, Proveedor, Personal | Obligatorio. |
| Tipo De Registro * | Entrada, Salida | Obligatorio. |
| Nombre * | Texto | Obligatorio. |
| Identificación * | Texto, con foto opcional | Obligatorio. |
| Placa | Texto | Obligatorio si el tipo es Vehículo. |
| Gafete | Texto | Opcional. |
| Hora * | Hora (prellenado con ahora) | Obligatorio. |
| Visitante Frecuente | Interruptor | Opcional. Si se activa, se guarda como frecuente. |
| Autorizado Hasta | Fecha | Opcional, solo si es frecuente. |

### 4.4 Registro De Punto (Automático)

| Dato | Origen |
|---|---|
| Código NFC | Lectura del chip. |
| Punto | Resuelto por código o elegido de la lista. |
| Fecha y hora | Dispositivo y servidor. |
| Latitud, longitud, precisión | GPS. |
| Método | NFC, GPS o Manual. |
| Motivo | Obligatorio si es manual. |

### 4.5 Cambiar Contraseña

| Campo | Validación |
|---|---|
| Contraseña Actual * | Obligatoria. |
| Nueva Contraseña * | Mayúscula y minúscula, un número, un símbolo, de 7 a 15 caracteres (panel de fortaleza). |
| Confirmar Contraseña * | Igual a la nueva. |

### 4.6 Iniciar Y Finalizar Turno

| Campo | Validación |
|---|---|
| Selfie (validación facial) | Obligatoria al iniciar si el cliente la tiene activa; rostro de frente, buena luz, sin lentes oscuros. |
| Ubicación | Obligatoria, dentro de la geocerca del sitio o con justificación. |
| Observaciones | Opcional al finalizar. |

### 4.7 Entrega De Turno (Al Finalizar)

| Campo | Tipo | Validación |
|---|---|---|
| Guardia Que Recibe * | Lista de guardias del siguiente turno | Distinto a quien entrega. |
| Zona * | Texto (prellenado) | Obligatorio. |
| Novedades Del Turno * | Texto largo | Obligatorio. |
| Pendientes Para El Relevo | Texto largo | Opcional. |
| Equipo Entregado | Texto (ej. radio, llaves, gafetes) | Opcional. |
| Incidencias Abiertas | Número (sugerido por el sistema) | Mayor o igual a 0. |

### 4.8 Recibir Turno

| Campo | Validación |
|---|---|
| Estado * | Recibido o Con Observaciones. |
| Observaciones | Obligatorio si es Con Observaciones. |

### 4.9 Mensaje

| Campo | Validación |
|---|---|
| Texto * | De 1 a 1000 caracteres. |
| Urgente | Interruptor (opcional). |

---

## 5. Datos Que La App Recibe Del Backend

| Endpoint | Para Qué |
|---|---|
| `POST /app/login` | Tokens, perfil, guardia ligado (CUIP, turno, zona, número de empleado, sucursal) y turno del día. |
| `GET /app/rondines/hoy` | Rondines con puntos: nombre, orden, código NFC, latitud y longitud, radio, frecuencia y tiempo mínimo. |
| `POST /app/rondines/:id/iniciar` · `/finalizar` · `/registro` | Ciclo del rondín; la respuesta del registro trae `{ valido, motivo }`. |
| `POST /app/posiciones` | Lote de posiciones con batería. |
| `POST /app/incidencias` | Multipart con evidencias. |
| `POST /app/accesos` | Registro en caseta. |
| `POST /app/panico` | Alerta de máxima prioridad. |
| `POST /app/sync` | Envío diferido idempotente (`uuid`). |
| `POST /app/turno/iniciar` (con `selfie`) · `POST /app/turno/finalizar` | Validación facial (`{ resultado, similitud }`) y entrega de turno. |
| `GET /app/entregas-turno/pendiente` · `PATCH /app/entregas-turno/:id/recibir` | Recibir el turno. |
| `GET /app/mensajes` · `POST /app/mensajes` · `PATCH /app/mensajes/leidos` | Chat con el supervisor. |
| `GET /app/accesos/frecuentes?q=` | Visitantes frecuentes vigentes. |
| `GET /app/me` · `POST /app/logout` | Perfil y salida. |

---

## 6. Criterios De Aceptación

1. Un guardia sin usuario ligado o dado de baja **no puede entrar**.
2. Un punto solo se marca válido con NFC correcto, GPS dentro del radio y dentro de su ventana de tiempo; en cualquier otro caso queda "Registro Inválido" con su motivo, también para el supervisor.
3. Sin señal, la app permite iniciar y finalizar rondines, registrar puntos, incidencias y accesos. Al volver la conexión todo se envía una sola vez.
4. El pánico llega al panel en menos de 5 s con la ubicación.
5. Colores, letras, textos en Title Case, sin negritas pesadas ni mayúsculas sostenidas, y alertas iguales a las del panel web.
6. Tema oscuro y claro con los tokens de la sección 1.1.
7. Si la selfie no coincide, el turno no se inicia sin aviso al supervisor, y el registro queda marcado para validación.
8. Ningún turno termina sin su Entrega De Turno, y el guardia entrante la ve al iniciar.
9. Los mensajes del supervisor llegan como notificación aunque la app esté cerrada; los urgentes, con sonido y vibración.
10. Un visitante frecuente se registra igual en cada entrada y salida; solo se ahorra la captura.
