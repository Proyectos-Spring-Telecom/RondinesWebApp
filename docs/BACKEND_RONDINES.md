# Backend Rondines — Plan De Construcción

> Base: **NextAPI** (`D:\Spring\NextAPI`) · NestJS 11 · TypeORM 0.3 · MySQL (`mysql2`) · JWT (`@nestjs/jwt` + `passport-jwt`) · `bcrypt` · `class-validator` · Swagger.
> Clientes del API: **panel web** (este repo, `environment.API_SECURITY` → `https://springtelecom.mx/sentinelAPI`) y **app del guardia** (teléfono / smartwatch).
> Fuente de requisitos: `Rondines_2025-10-22_2.pdf` (módulos de las págs. 9–12).

---

## 0. Reglas Generales

| Tema | Regla |
|---|---|
| Prefijo | Todo cuelga de `/sentinelAPI` (igual que hoy el front). |
| Respuesta | Reusar `src/common/ApiResponse.ts` de NextAPI: `{ success, message, data, total? }`. El front ya acepta `data` como arreglo u objeto (`extraerFilas`). |
| Listas | `GET /{recurso}/list` (todo, filtrado por alcance) y `GET /{recurso}/{page}/{limit}` (paginado). |
| CRUD | `GET /{recurso}/{id}`, `POST /{recurso}`, `PUT /{recurso}/{id}` (o `PATCH /{recurso}/{id}` donde ya existe), `PATCH /{recurso}/estatus/{id}` con `{ estatus, motivo? }`. |
| Borrado | Lógico (`Estatus = 0`) por defecto; eliminación definitiva solo con permiso y registro en bitácora (PDF: *Altas Y Bajas*). |
| Fechas | UTC en BD, ISO 8601 en el API (`yyyy-MM-ddTHH:mm:ss`). |
| Alcance | Todo query de negocio pasa por **TenantFilterService** (rol + cliente + hijos). |
| Auditoría | Toda escritura registra en `Bitacora` (usuario, acción, entidad, id, IP, antes/después). |
| Textos | Mensajes al usuario en español; títulos en Title Case (lo pinta el front). |

---

## 1. Fase 1 — Base Principal (Copiar De NextAPI)

**Solo** estos elementos. No traer nada de dispositivos, alarmas, instalaciones, telemetría, CRM, órdenes de servicio, etc.

### 1.1 Archivos A Copiar

| Origen (NextAPI) | Para Qué |
|---|---|
| `src/main.ts`, `src/app.module.ts` (limpio) | Arranque, CORS, `ValidationPipe`, Swagger, prefijo global. |
| `src/auth/*` (sin `auth-face.controller.ts` y sin `behavior-iq-auth.service.ts`) | Login, `me`, `refresh`, `logout`, recuperar/cambiar contraseña, códigos. |
| `src/guard/jwt-auth.guard.ts`, `jwt-password-change.guard.ts`, `roles.guard.ts` | Autenticación y autorización por rol. |
| `src/common/` (ApiResponse, decorators, dto, estatus.enum, tenant-filter, validators, transforms, jwt-expires.util) | Utilerías comunes y **filtrado por cliente**. |
| `src/usuarios/*` (quitar `face-auth`, `asignacion/instalaciones`, `mi-nip`) | Usuarios con foto (multipart). |
| `src/roles/*`, `src/permisos/*`, `src/modulos/*` | Roles, permisos (incluye `permisosAgrupados`), módulos. |
| `src/clientes/*` | Clientes (empresas/sitios) y jerarquía padre/hijo. |
| `src/mail/*` | Correos de recuperación de contraseña. |
| `src/s3/*` | Fotos de perfil y evidencias. |
| `src/bitacora/*` + `src/entities/Bitacora.ts` | Auditoría. |
| Entidades: `Usuarios`, `Roles`, `Permisos`, `Modulos`, `UsuariosPermisos`, `Clientes`, `CodigoAutenticacion`, `Bitacora` | Modelo base. |

### 1.2 Ajustes Sobre La Base

1. **Usuarios = solo acceso al sistema** (panel web o app). El formulario ya **no** captura CURP, RFC, dirección, número de empleado, sucursal ni arrendador: esos datos viven en **Personal De Seguridad** (ver 2.2).
   El `POST/PATCH /usuarios` (multipart) acepta: `userName (correo), passwordHash (solo al crear), nombre, apellidoPaterno, apellidoMaterno?, telefono, estatus, idRol, permisosIds[], fotoPerfil?`.
   - `idCliente` **ya no lo manda el front**: el backend asigna el cliente de quien crea el usuario (alcance del `TenantFilterService`); SA/Administrador pueden recibirlo opcional por API.
   - `fotoPerfil` es opcional. Si no hay foto guardar `NULL` (no cadena vacía); el front pinta `https://nextspring.s3.us-east-1.amazonaws.com/Imagenes/user.png` cuando llega `null`, `''` o `' '`.
   - Reglas de contraseña que valida el front (repetirlas en backend): mayúscula y minúscula, al menos un número, un símbolo, de 7 a 15 caracteres.
   - `permisosIds[]` es obligatorio (mínimo 1). El front los elige por módulo con `GET /permisos/permisosAgrupados`.
   - Columnas que se habían propuesto en `Usuarios` (`Direccion, Curp, Rfc, NumeroEmpleado, Sucursal, Cuip`) **no se agregan**; si ya existen, dejarlas sin uso y migrar sus datos a `Guardias`.
   - La columna "Arrendador" se retiró del grid; `GET /usuarios/:page/:limit` ya no necesita mandar el cliente para mostrarlo.
2. **Bajas con motivo**: `PATCH /usuarios/estatus/:id` con `{ estatus: 0, motivo }` (el front pide el motivo al desactivar). Guardar en tabla nueva `MovimientosPersonal` (`IdUsuario, IdGuardia?, Tipo [Alta|Baja|Reactivacion|Eliminacion], Motivo, Fecha, IdResponsable`). Al dar de baja: revocar sesiones del usuario (bloqueo automático de acceso).
3. **Roles semilla** (ajustar `TenantFilterService.ROLES_SIN_FILTRO` y `ROLES_POR_ASIGNACION`):
   | Id | Rol | Alcance |
   |---|---|---|
   | 1 | SuperAdmin (SA) | Global |
   | 2 | Administrador | Global |
   | 3 | Supervisor | Su cliente + hijos |
   | 4 | Monitorista | Su cliente + hijos |
   | 5 | Guardia | Solo lo asignado (zonas / rondines) |
   | 6 | Cliente | Solo lectura de su cliente |
4. **Permisos**: mantener el catálogo por módulo (el front usa `Permiso` enum en `src/app/entities/permiso.enum.ts`). Sembrar módulos: Usuarios, Roles, Permisos, Módulos, Clientes y, en fase 2, Rondines, Puntos De Control, Incidencias, Accesos, Personal, Turnos, Monitoreo, Alertas, Reportes, Sesiones, Bitácora.
5. **Login**: el front llama `POST /login` y `GET /login/me` (`ensureSessionValid`). `me` debe regresar `{ id, nombre, apellidoPaterno, apellidoMaterno, userName, telefono, fotoPerfil, rolNombre, idRol, idCliente, nombreCliente, telefonoCliente, emailCliente, ultimoLogin, fechaCreacion, permisos: number[] }`.

### 1.3 Endpoints De La Base (Ya Usados Por El Front)

| Módulo | Endpoints |
|---|---|
| Auth | `POST /login` · `GET /login/me` · `POST /login/refresh` · `POST /login/logout` · `POST /login/usuario/solicitud/recuperacion` · `POST /login/recuperar/confirmacion` · `POST /login/cambiar/accesso` |
| Usuarios | `GET /usuarios/list` · `GET /usuarios/:page/:limit` · `GET /usuarios/list/rol/operador` · `GET /usuarios/:id` · `POST /usuarios` · `PATCH /usuarios/:id` · `PATCH /usuarios/estatus/:id` · `PATCH /usuarios/actualizar/contrasena/:id` |
| Roles | `GET /roles/list` · `GET /roles/:page/:limit` · `GET /roles/:id` · `POST /roles` · `PUT /roles/:id` · `PATCH /roles/estatus/:id` |
| Permisos | `GET /permisos/list` · `GET /permisos/permisosAgrupados` · `GET /permisos/:page/:limit` · `GET /permisos/:id` · `POST /permisos` · `PUT /permisos/:id` · `PATCH /permisos/:id/estatus` |
| Módulos | `GET /modulos/list` · `GET /modulos/:page/:limit` · `GET /modulos/:id` · `POST /modulos` · `PUT /modulos/:id` · `PATCH /modulos/:id/estatus` |
| Clientes | `GET /clientes/list` · `GET /clientes/:page/:limit` · `GET /clientes/:id` · `POST /clientes` · `PATCH /clientes/:id` · `PATCH /clientes/estatus/:id` |

#### Clientes: Campos Y Documentos Que Envía El Front

`POST/PATCH /clientes` (multipart): `idPadre?, tipoPersona (1 Física | 2 Moral), rfc (≤13), nombre (o razón social), apellidoPaterno (obligatorio solo Física), apellidoMaterno?, telefono?, correo?, sitioWeb?, calle, numeroExterior, numeroInterior?, colonia, cp, entreCalles?, municipio, estado, nombreEncargado?, telefonoEncargado?, correoEncargado? (Moral), estatus`.
Archivos (cada uno opcional, PDF o imagen): `logotipo, constanciaSituacionFiscal, comprobanteDomicilio, licenciaFuncionamiento, constanciaProteccionCivil, usoSuelo, planoCatastral, actaConstitutiva, poderRepresentanteLegal, ineRepresentanteLegal`.
`socios[]` (solo Moral): `{ id?, nombre?, rfc?, constanciaFiscalArchivo?, comprobanteDomicilioArchivo?, identificacionOficialArchivo? }`.
- `GET /clientes/list` y `GET /clientes/:page/:limit` deben regresar las **URL planas** de cada documento (una columna por documento, `null` si no hay). El grid las lista con su nombre y las abre en el visor.
- Guardar en S3 con nombre único; regresar la URL pública firmada o permanente.

**Criterio De Terminado Fase 1**: el panel inicia sesión, carga `me`, muestra solo los menús permitidos, y los CRUD de Usuarios / Roles / Permisos / Módulos / Clientes funcionan filtrados por cliente.

---

## 2. Fase 2 — Módulos De Operación Para El Panel Web

### 2.1 Sesiones Del Sistema (PDF: *Control De Accesos Y Sesiones*)

> En el panel se llama **Sesiones Del Sistema** (Gestión) para no confundirlo con **Control De Accesos** (caseta, 2.5). Pestañas: *Conectados Ahora* (tarjetas con usuario, rol, dispositivo, IP, inicio, última actividad y botón Cerrar Sesión) e *Historial* (filtros Desde / Hasta / Usuario, conteo de correctos / fallidos / otros).
> `GET /sesiones/activas` debe regresar por sesión: `{ id, usuario, rol, ip, dispositivo, plataforma, inicio, ultimaActividad, actual (bool: es la sesión de quien consulta) }`.
> `GET /sesiones/historial` por registro: `{ id, fecha, usuario, evento [Inicio De Sesión|Cierre De Sesión|Intento Fallido|Bloqueado|Expirada|Cierre Remoto], ip, dispositivo, motivo }`.

Tabla `Sesiones`: `Id, IdUsuario, Ip, UserAgent, Dispositivo, Plataforma [Web|App|Reloj], FechaInicio, UltimaActividad, FechaFin, Estatus, MotivoCierre`.
- Crear registro en cada login; actualizar `UltimaActividad` en cada request autenticado (middleware ligero, cada 60 s máx).
- Cierre automático por inactividad: el front ya cierra a los 15 min; el backend invalida tokens con `UltimaActividad` > 30 min (job).

| Endpoint | Front |
|---|---|
| `GET /sesiones/activas` | Tarjetas de sesiones activas |
| `GET /sesiones/historial?fechaInicio&fechaFin&usuario` | Grid de historial |
| `DELETE /sesiones/:id` | Cierre remoto (revoca refresh token) |

### 2.2 Personal, Turnos Y Puntos De Control (Catálogos)

Patrón `CrudApi` del front: `GET /x/list`, `GET /x/:id`, `POST /x`, `PUT /x/:id`, `DELETE /x/:id`, `PATCH /x/estatus/:id`.

| Recurso | Tabla Y Campos |
|---|---|
| `/personal` | `Guardias`: `IdUsuario (obligatorio, único), Nombre, ApellidoPaterno, ApellidoMaterno, Cuip (^[A-Z0-9]{10,20}$, único), Curp (18, formato CURP), Rfc (12–13, formato RFC), NumeroEmpleado, Sucursal, Telefono, Correo, Direccion, IdTurno, Zona, Dispositivo (IMEI/serie reloj), Estado [Activo|En Servicio|Descanso|Vacaciones|Baja], IdCliente, Estatus` |
| `/turnos` | `Turnos`: `Nombre, HoraInicio (HH:mm), HoraFin, Dias [Lun-Vie|Lun-Sáb|Todos|Fin de semana|24x24|12x12], ToleranciaMin, IdCliente, Estatus`. En el menú está en **Operación**. |

**Unión Usuario ↔ Personal De Seguridad**

- El formulario de Personal empieza con **Usuario Del Sistema** (select de `GET /usuarios/list`, solo activos). Al elegirlo, el front llena nombre, apellidos, correo y teléfono; el resto (CUIP, CURP, RFC, número de empleado, sucursal, dirección, turno, zona, reloj, situación) se captura ahí.
- `GET /usuarios/list` debe regresar por usuario: `id, nombre, apellidoPaterno, apellidoMaterno, userName, telefono, estatus` (opcional: `tieneGuardia` para ocultar los ya ligados).
- Un usuario solo puede estar ligado a **un** guardia (`UNIQUE(IdUsuario)` en `Guardias`); responder 409 con mensaje claro si ya está ligado.
- Baja del guardia (`Estado = Baja` o `PATCH /personal/estatus/:id` con 0) ⇒ desactivar también el usuario y revocar sus sesiones; registrar en `MovimientosPersonal`.
- La app del guardia inicia sesión con el **usuario**; con `IdUsuario` el backend resuelve su guardia, turno y rondines.
| `/puntos-control` | `PuntosControl`: `Nombre, Zona, CodigoNfc (UID hex, único por cliente), Latitud, Longitud, RadioMetros, TiempoMinimoMin?, FrecuenciaMin, Descripcion, IdCliente, Estatus` |

### 2.3 Rondines (PDF: *Inicio Y Cierre De Rondín · Puntos De Control*)

Tablas:
- `Rondines`: `Id, Guardia, IdGuardia?, Ruta, Zona, Estado [Asignado|Pendiente|En curso|Finalizado|Cancelado], FechaInicio, FechaFin?, IdCliente, Estatus, CreadoPor`.
- `RondinPuntos`: `IdRondin, Orden, Nombre, IdPuntoControl?, Latitud?, Longitud?`.
- `RegistrosRondin` (bitácora digital con *timestamp*): `IdRondin, IdPunto, IdGuardia, Tipo [Inicio|Punto|Fin], Fecha, Latitud, Longitud, PrecisionM, Metodo [NFC|GPS|Manual], CodigoNfc?, IdDispositivo, Valido (bool), MotivoInvalido?`.

| Endpoint | Notas |
|---|---|
| `GET /rondines/list` · `GET /rondines/:page/:limit` · `GET /rondines/:id` | `:id` incluye `puntosControl[]` ordenados. |
| `POST /rondines` · `PATCH /rondines/:id` | Body del front: `{ guardia, idGuardia, ruta, zona, estado, fechaInicio, fechaFin, estatus, puntosControl: [{ nombre, orden, latitud, longitud }] }`. |
| `PATCH /rondines/estatus/:id` | Activar / desactivar. |
| `PATCH /rondines/:id/reprogramar` | `{ fechaInicio, fechaFin, idGuardia? }` (PDF: reprogramar o asignar reemplazo). |

### 2.4 Incidencias (PDF: *Anomalías E Incidencias*)

`Incidencias`: `Tipo [Robo|Intrusión|Falla de equipo|Accidente|Incidente menor|Otro]` (*Incidente menor*: puertas mal cerradas, luces encendidas, etc. — el PDF pide que también queden documentados), `, NivelRiesgo [Bajo|Medio|Alto|Crítico], Estado [Abierta|En seguimiento|Resuelta], Descripcion, Guardia, Zona, Fecha, IdRondin?, Latitud?, Longitud?, IdCliente, Estatus`.
`IncidenciaEvidencias`: `IdIncidencia, Tipo [Foto|Video|Audio|Url], Url (S3), Fecha`.

| Endpoint | Notas |
|---|---|
| `GET /incidencias/list` · `/:page/:limit` · `/:id` · `POST` · `PATCH /:id` · `PATCH /estatus/:id` | `evidencia` acepta URL (hoy) o multipart `archivos[]` (app). |
| `GET /incidencias/hoy` · `/incidencias/rango-paginado` · `/incidencias/ultimo-hit` | Ya existen en el servicio del front. |
| `PATCH /incidencias/:id/estado` | `{ estado, comentario }` → historial `IncidenciaSeguimiento`. |
| Al crear con riesgo Alto/Crítico | Generar alerta y notificar (WebSocket + correo/SMS). |

### 2.5 Control De Accesos (Caseta)

`Accesos`: `Nombre, Identificacion, Placa?, Tipo [Visitante|Vehículo|Proveedor|Personal], TipoRegistro [Entrada|Salida], Hora, Gafete?, Frecuente (bool), VigenciaHasta (date)?, IdGuardia, IdCliente, Estatus`.
Endpoints: `GET /accesos/list` · `/:page/:limit` · `/:id` · `POST` · `PATCH /:id` · `PATCH /estatus/:id`.

**Visitantes Frecuentes** (PDF: "a los visitantes frecuentes los dejan pasar sin registro formal"):
- Al marcar `frecuente = true` se guarda (o actualiza) en `VisitantesFrecuentes`: `Nombre, Identificacion, Placa?, Tipo, VigenciaHasta?, IdCliente, Estatus`.
- `GET /accesos/frecuentes?q=` busca por nombre, identificación o placa, solo vigentes. El guardia lo elige y se crea el acceso con los datos prellenados: **siempre queda registro**, aunque sea frecuente.
- Vigencia vencida ⇒ ya no aparece como autorizado y se pide el registro completo.

### 2.6 Monitoreo En Vivo Y Alertas (PDF: *Supervisión*)

| Endpoint | Respuesta |
|---|---|
| `GET /monitoreo/posiciones?zona&turno` | `[{ idGuardia, guardia, zona, turno, estado [En rondín|Detenido|Sin señal|Pánico], latitud, longitud, bateria, rondin, avance, fecha }]` (última posición por guardia). |
| `GET /monitoreo/recorrido/:idGuardia?desde&hasta` | Polilínea del recorrido (historial para auditoría). |
| WebSocket `/ws/monitoreo` | Evento `posicion`, `alerta`, `panico` (el front hoy hace *polling* cada 5 s; el socket lo reemplaza). |
| `GET /alertas/list?estado&tipo&prioridad` | `[{ id, tipo [PUNTO_OMITIDO|FUERA_DE_TIEMPO|GEOCERCA|PANICO|SIN_SENAL|IDENTIDAD], titulo, guardia, zona, prioridad, estado, fecha }]` |
| `PATCH /alertas/:id/atender` | `{ estado [En atención|Atendida], comentario }` |
| `GET /supervision/list` · `/:page/:limit` · `PATCH /supervision/reasignar/:id` | Validación de registros y reasignación. |

**Motor De Alertas** (job cada 1 min, `@nestjs/schedule`):
1. Punto no registrado dentro de `FrecuenciaMin` → `PUNTO_OMITIDO`.
2. Rondín no iniciado/cerrado en su horario + tolerancia → `FUERA_DE_TIEMPO`.
3. Posición fuera del radio/geocerca de la zona → `GEOCERCA`.
4. Sin posición del dispositivo > 5 min → `SIN_SENAL`.
5. Registro con GPS fuera de `RadioMetros` del punto o dispositivo no asignado → `RegistrosRondin.Valido = 0` + alerta de inconsistencia (PDF: *Validación De Registro De Guardias*).
Envío: WebSocket al panel + push a la app + correo/SMS según configuración.

### 2.7 Reportes (PDF: *Reportes*)

| Endpoint | Columnas Que Espera El Front |
|---|---|
| `GET /reportes/rondines?fechaInicio&fechaFin&guardia&zona&turno` | `guardia, ruta, zona, fechaInicio, fechaFin, duracionMin, puntosTotales, puntosCompletados, cumplimiento, estado` |
| `GET /reportes/incidencias?...` | `fecha, tipo, nivelRiesgo, estado, guardia, zona, descripcion, evidencia` |
| `GET /reportes/horas-servicio?...&agrupar=dia|semana|mes` | `guardia, turno, zona, horasProgramadas, horasCumplidas, retardos, faltas, cumplimiento` |
| `GET /reportes/list` · `GET /reportes/:id/exportar/pdf|excel` | Reportes guardados (el front ya los consume). |

Horas cumplidas = suma de (Fin − Inicio) de rondines finalizados; retardos/faltas cruzando `Turnos` con el primer registro del día.

### 2.8 Bitácora

`GET /bitacora` (paginado, filtros por usuario, módulo, fechas). Se alimenta automáticamente desde un *interceptor* global en escrituras.

### 2.9 Entrega De Turno (PDF: *"En los cambios de turno no siempre se entrega un reporte claro al guardia entrante"*)

Pantalla del panel en **Operación → Entrega De Turno** (catálogo `CrudApi`, recurso `entregas-turno`).

`EntregasTurno`: `Id, Fecha (servidor), IdGuardiaSaliente, IdGuardiaEntrante, IdTurno, Zona, Novedades (text, obligatorio), Pendientes (text)?, EquipoEntregado?, IncidenciasAbiertas (int), Estado [Entregado|Recibido|Con Observaciones], FechaRecibido?, ObservacionesRecibe?, IdCliente, Estatus`.

| Endpoint | Notas |
|---|---|
| `GET /entregas-turno/list` | Lista con nombres resueltos: `guardiaSaliente`, `guardiaEntrante`, `turno` (texto) y `fecha`. |
| `GET /entregas-turno/:id` · `POST /entregas-turno` · `PUT /entregas-turno/:id` · `DELETE /entregas-turno/:id` · `PATCH /entregas-turno/estatus/:id` | CRUD estándar. Body del front: `{ idGuardiaSaliente, idGuardiaEntrante, idTurno, zona, novedades, pendientes, equipoEntregado, incidenciasAbiertas, estado }`. |
| `PATCH /entregas-turno/:id/recibir` | `{ estado: Recibido|Con Observaciones, observaciones? }` (lo usa la app del guardia entrante). |

Reglas: saliente ≠ entrante; al crear, sugerir `IncidenciasAbiertas` con las incidencias abiertas de la zona; notificar al guardia entrante (push). La app la crea al **finalizar turno** y el entrante la confirma al **iniciar turno**.

### 2.10 Mensajes Supervisor ↔ Guardia (PDF: *"Comunicación directa entre supervisores y personal operativo"*)

Pantalla del panel en **Operación → Mensajes** (lista de conversaciones por guardia, aviso general, respuestas rápidas, marca de urgente; se refresca cada 10 s hasta tener WebSocket).

`Mensajes`: `Id, IdRemitente, IdDestinatario (null = aviso general), Texto, Prioridad [Normal|Urgente], Fecha, Leido, FechaLeido?, IdCliente`.

| Endpoint | Respuesta / Body |
|---|---|
| `GET /mensajes/conversaciones` | `[{ idUsuario, nombre, rol, zona, ultimoMensaje, fechaUltimo, noLeidos, enLinea }]` (guardias del alcance de quien consulta; `enLinea` desde `Sesiones`). |
| `GET /mensajes/conversacion/:idUsuario` | `[{ id, idRemitente, idDestinatario, texto, fecha, leido, prioridad, propio }]` en orden cronológico (`propio` = lo envió quien consulta). |
| `POST /mensajes` | `{ idDestinatario | null, texto, prioridad }`. `null` ⇒ se entrega a todos los guardias activos del cliente. |
| `PATCH /mensajes/leidos/:idUsuario` | Marca como leídos los mensajes recibidos de ese usuario. |
| WebSocket `/ws/mensajes` | Evento `mensaje` y `leido` (reemplaza el *polling*). |

Push a la app en cada mensaje; los urgentes con sonido y vibración prolongada.

---

## 3. Fase 3 — API De La App Del Guardia (Teléfono)

Prefijo sugerido: `/sentinelAPI/app`. Autenticación propia (`Plataforma = App`, refresh de larga duración, 1 dispositivo activo por guardia).

| Endpoint | Uso |
|---|---|
| `POST /app/login` | `{ userName, password, idDispositivo, modelo, versionApp }` → tokens + perfil + datos del guardia ligado (`Guardias.IdUsuario`) + turno del día. Rechazar si el usuario no tiene guardia activo. |
| `POST /app/turno/iniciar` · `POST /app/turno/finalizar` | Validación de identidad al iniciar turno (PDF: *Identificación Del Guardia*). Iniciar: `{ latitud, longitud, precision }` + `selfie` multipart. Finalizar: crea la **Entrega De Turno** (2.9). |
| Validación biométrica facial | El backend compara la `selfie` contra la foto registrada del guardia (proveedor de reconocimiento facial, p. ej. AWS Rekognition `CompareFaces`) y guarda en `ValidacionesIdentidad`: `IdGuardia, Fecha, Tipo [Turno|Rondin|Punto], Similitud (%), Resultado [Valida|No Coincide|Sin Rostro], UrlSelfie`. Umbral configurable por cliente (sugerido 90 %). Resultado "No Coincide" ⇒ alerta `IDENTIDAD` al supervisor y el registro queda marcado para validación en **Supervisión**. Configurable por cliente: obligatoria al iniciar turno y opcional por punto. |
| `GET /app/entregas-turno/pendiente` · `PATCH /app/entregas-turno/:id/recibir` | El guardia entrante ve las novedades del relevo y las confirma. |
| `GET /app/mensajes` · `POST /app/mensajes` · `PATCH /app/mensajes/leidos` | Chat con su supervisor y avisos generales. |
| `GET /app/accesos/frecuentes?q=` | Buscar visitante frecuente vigente para registrar su acceso con datos prellenados. |
| `GET /app/rondines/hoy` | Rondines asignados con puntos (nombre, orden, codigoNfc, lat/lng, radio, ventana de tiempo). |
| `POST /app/rondines/:id/iniciar` · `POST /app/rondines/:id/finalizar` | `{ fecha, latitud, longitud, precision }`. |
| `POST /app/rondines/:id/registro` | Lectura de punto: `{ codigoNfc?, idPunto, fecha, latitud, longitud, precision, metodo }`. El backend valida NFC + distancia + tiempos mín/máx y responde `{ valido, motivo }`. |
| `POST /app/posiciones` | Lote de posiciones `[{ fecha, latitud, longitud, precision, bateria }]` (cada 5–15 s, enviar en lote). |
| `POST /app/incidencias` | Multipart: datos + `archivos[]` (foto/video/nota de voz) → S3. |
| `POST /app/panico` | `{ fecha, latitud, longitud }` → alerta `PANICO` prioridad máxima, broadcast inmediato. |
| `POST /app/accesos` | Registro en caseta desde el teléfono. |
| `POST /app/sync` | Envío diferido de registros hechos sin señal (cada item con `uuid` cliente para idempotencia). |
| `GET /app/me` · `POST /app/logout` | Perfil y cierre. |

Reglas: idempotencia por `uuid` en todos los POST de la app; hora del dispositivo + hora del servidor guardadas (detectar manipulación); rechazar registros con `precision` > radio del punto.

---

## 4. Fase 4 — Integración Smartwatch (PDF: *Integración*)

- Servicio de ingesta (`/sentinelAPI/reloj` o *gateway* TCP/MQTT según proveedor) que normaliza: posición, batería, lectura NFC, SOS, caída, entrada/salida de geocerca, foto.
- Tablas: `Dispositivos` (Imei, Modelo, Sim, IdGuardia, UltimaConexion), `PosicionesDispositivo` (particionada por fecha), `EventosDispositivo`.
- Los eventos del reloj alimentan las mismas tablas que la app (`RegistrosRondin`, `Alertas`, posiciones) para que el panel no distinga el origen.
- Audio bidireccional / llamada SOS: lo resuelve el proveedor del reloj; el backend solo guarda el evento y notifica.

---

## 5. Orden De Trabajo

1. **Fase 1** (base): copiar módulos listados, limpiar `app.module.ts`, migraciones de columnas nuevas de `Usuarios` y `MovimientosPersonal`, semillas de roles/permisos/módulos. Probar con el panel.
2. **Fase 2a**: Sesiones, Personal, Turnos, Puntos De Control (catálogos simples).
3. **Fase 2b**: Rondines + Incidencias + Accesos (con evidencias S3 y visitantes frecuentes) + Entrega De Turno + Mensajes.
4. **Fase 2c**: Monitoreo (posiciones, recorrido, WebSocket) + motor de alertas + Supervisión.
5. **Fase 2d**: Reportes + Bitácora.
6. **Fase 3**: API de la app del guardia (en paralelo a 2c si hay equipo móvil).
7. **Fase 4**: Smartwatch.

## 6. Pendientes Del Front Que Dependen Del Backend

- Envío de reportes por correo (`POST /reportes/enviar` con PDF adjunto).
- Resúmenes semanales/mensuales programados (job + correo).
- Corregir IDs de permisos de Roles (`30 Agregar`, `31 Actualizar`, `33 Eliminar` en `permiso.enum.ts`): el front quitó temporalmente la validación en la lista de Roles hasta que la BD tenga esos IDs.

---

## 7. Cambios Recientes Del Front (Impacto En El Backend)

| Pantalla | Cambio | Qué Debe Hacer El Backend |
|---|---|---|
| Usuarios | Ya no captura CURP, RFC, dirección, núm. empleado, sucursal ni arrendador. Foto opcional. Permisos por módulo. | Aceptar el body reducido; asignar cliente por alcance; foto `NULL` si no hay. |
| Personal De Seguridad | Primer campo: Usuario Del Sistema. Nuevos: CURP, RFC, núm. empleado, sucursal. | Columnas nuevas en `Guardias`, `IdUsuario` único, baja en cascada al usuario. |
| Turnos | Se movió al menú Operación. | Mover su módulo de permisos al grupo de Operación (solo semilla/orden). |
| Clientes | Formulario en pasos (fiscales, contacto, domicilio, documentos y socios); grid muestra la lista de documentos y los abre en visor. | Regresar URLs planas por documento en lista y detalle. |
| Sesiones | Renombrado a *Sesiones Del Sistema*; tarjetas e historial con conteos. | Campos `actual` y `plataforma`; eventos con nombres estándar. |
| Entrega De Turno (nuevo, Operación) | Catálogo con saliente, entrante, turno, zona, novedades, pendientes, equipo, incidencias abiertas y estado. | Tabla `EntregasTurno` y endpoints de 2.9. |
| Mensajes (nuevo, Operación) | Chat por guardia, aviso general, respuestas rápidas, urgente. | Tabla `Mensajes` y endpoints de 2.10; WebSocket y push. |
| Control De Accesos | Campos nuevos: gafete, visitante frecuente y autorizado hasta. | Columnas nuevas, tabla `VisitantesFrecuentes`, `GET /accesos/frecuentes`. |
| Incidencias | Tipo nuevo *Incidente Menor*. | Agregar al catálogo de tipos. |
| Módulos, Permisos, Roles | Formularios nuevos con validación de campos obligatorios. | Sin cambios de contrato. |
| Todas | Alerta de campos faltantes y validaciones en front. | Repetir validaciones (obligatorios, formatos, únicos) y responder `{ success:false, message }` legible. |

---

## 7.1 Cobertura Del PDF (Requerimiento → Dónde Se Atiende)

| Requerimiento Del PDF | Panel Web | Backend (Este MD) | App |
|---|---|---|---|
| Registro de usuarios | Gestión → Usuarios (acceso) + Personal De Seguridad (datos personales del guardia) | 1.2, 2.2 | Login con usuario |
| Gestión de roles y permisos | Roles, Permisos, Módulos | 1.2, 1.3 | — |
| Gestión del personal (C.U.I.P.) | Personal De Seguridad | 2.2 | Perfil del guardia |
| Control de accesos y sesiones | Sesiones Del Sistema | 2.1 | Sesión única por dispositivo |
| Recuperación y actualización de datos | Recuperar contraseña, Mi Perfil | 1.3 (Auth) | Recuperar / cambiar contraseña |
| Altas y bajas de usuario | Desactivar con motivo, baja en cascada guardia → usuario | 1.2, 2.2 | Bloqueo al dar de baja |
| Inicio y cierre de rondín | Rondines | 2.3, 3 | Rondín en curso |
| Puntos de control (NFC / GPS) | Puntos De Control | 2.2, 2.3 | Registro de punto |
| Anomalías e incidencias (incluye menores) | Incidencias | 2.4 | Reportar incidencia |
| Control de accesos en caseta + visitantes frecuentes | Control De Accesos | 2.5 | Registrar acceso |
| Monitoreo en tiempo real (5 s, filtros) | Supervisión En Vivo | 2.6 | Envío de posiciones |
| Validación de registro de guardias | Validación De Guardias | 2.6 | Respuesta `{ valido, motivo }` |
| Alertas por incumplimiento | Alertas | 2.6 (motor) | Push |
| Historial / incidencias / horas / exportación | Generador De Reportes, Reportes Guardados | 2.7 | — |
| Identificación del guardia y validación biométrica facial | Supervisión (registros marcados) | 3 (`ValidacionesIdentidad`) | Selfie al iniciar turno |
| Comunicación supervisor ↔ guardia | Mensajes | 2.10 | Mensajes |
| Entrega de turno / novedades al relevo | Entrega De Turno | 2.9 | Finalizar / recibir turno |
| Botón de pánico | Alertas + Supervisión En Vivo | 2.6, 3 | Pánico |
| Smartwatch (geocerca, NFC, SOS, audio, cámara, 4G) | Supervisión En Vivo | 4 | Esfera del reloj |

Decisión tomada: los datos personales (dirección, CURP, RFC, núm. de empleado, sucursal) se capturan en **Personal De Seguridad** para los guardias; los usuarios que no son guardias (administradores, supervisores, monitoristas) solo requieren nombre, correo, teléfono y rol.

---

## 8. Resumen Del Backend

El backend de **Rondines** es una API NestJS + MySQL que da servicio a **dos clientes**:

1. **Panel web** (este repo): administración y supervisión.
   - **Gestión:** usuarios (solo acceso), roles, permisos, módulos, clientes con sus documentos y socios, personal de seguridad unido a su usuario, y sesiones del sistema.
   - **Operación:** rondines con sus puntos de control, puntos de control con NFC/GPS, incidencias con evidencias (incluidas las menores), control de accesos en caseta con visitantes frecuentes, turnos, entrega de turno, mensajes con los guardias y bitácora.
   - **Monitoreo:** posiciones en vivo, recorridos, alertas automáticas y validación de registros.
   - **Reportes:** rondines, incidencias y horas de servicio, exportables a PDF/Excel.
2. **App del guardia** (teléfono y smartwatch).
   - El guardia inicia sesión con su usuario, valida su identidad con selfie al iniciar turno, recibe la entrega del turno anterior, ve sus rondines del día y registra cada punto (NFC + GPS validados por el servidor).
   - Chatea con su supervisor y deja la entrega de turno al salir.
   - Envía posiciones periódicas, reporta incidencias con foto/video/audio, registra accesos y presiona pánico.
   - Trabaja sin señal y sincroniza después de forma idempotente.

Todo pasa por **JWT + permisos por módulo**, se **filtra por cliente** (cada empresa solo ve lo suyo), queda en **bitácora** y guarda archivos en **S3**. Un **motor de alertas** cada minuto detecta puntos omitidos, retrasos, salidas de geocerca, pérdida de señal y registros inválidos, y avisa al panel (WebSocket) y a la app (push).

Se construye en fases:

| Fase | Contenido |
|---|---|
| 1 | Base copiada de NextAPI (auth, usuarios, roles, permisos, módulos, clientes). |
| 2 | Operación, monitoreo, reportes. |
| 3 | API de la app. |
| 4 | Smartwatch. |
