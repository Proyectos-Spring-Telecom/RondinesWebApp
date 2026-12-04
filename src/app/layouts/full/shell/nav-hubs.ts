import { Permiso } from 'src/app/entities/permiso.enum';

/**
 * Modelo de navegación "por hubs" (reemplaza al sidebar tradicional).
 * Cada hub es un botón del dock; al abrirlo se despliega un lanzador con
 * tarjetas de acceso (destinos) a sus pantallas.
 */
export interface NavDestino {
  titulo: string;
  descripcion: string;
  ruta: string;
  icono: string;
  permiso?: number | number[];
  /** Palabras extra para la paleta de comandos. */
  claves?: string;
}

export interface NavHub {
  id: string;
  titulo: string;
  icono: string;
  /** Color de acento del hub (CSS). */
  color: string;
  /** Si tiene ruta directa, el dock navega sin abrir lanzador. */
  ruta?: string;
  destinos: NavDestino[];
}

const permisosUsuarios = [
  Permiso.CONSULTAR_USUARIO,
  Permiso.AGREGAR_USUARIO,
  Permiso.ACTUALIZAR_USUARIO,
  Permiso.ELIMINAR_USUARIO,
];

export const NAV_HUBS: NavHub[] = [
  {
    id: 'inicio',
    titulo: 'Inicio',
    icono: 'layout-dashboard',
    color: 'var(--st-brand)',
    ruta: '/starter',
    destinos: [
      {
        titulo: 'Centro De Mando',
        descripcion: 'Resumen operativo del día en tiempo real.',
        ruta: '/starter',
        icono: 'layout-dashboard',
        claves: 'dashboard inicio tablero kpi',
      },
    ],
  },
  {
    id: 'operacion',
    titulo: 'Operación',
    icono: 'route',
    color: '#22d3ee',
    destinos: [
      {
        titulo: 'Rondines',
        descripcion: 'Rutas programadas, inicio y cierre de recorridos.',
        ruta: '/rondines',
        icono: 'route',
        claves: 'recorrido ruta guardia',
      },
      {
        titulo: 'Puntos De Control',
        descripcion: 'Etiquetas NFC y coordenadas GPS de cada punto.',
        ruta: '/puntos-control',
        icono: 'nfc',
        claves: 'nfc rfid gps checador punto',
      },
      {
        titulo: 'Incidencias',
        descripcion: 'Anomalías reportadas con evidencia y seguimiento.',
        ruta: '/incidencias',
        icono: 'alert-triangle',
        claves: 'incidente anomalia evidencia',
      },
      {
        titulo: 'Control De Accesos',
        descripcion: 'Entradas y salidas de visitantes y proveedores.',
        ruta: '/accesos',
        icono: 'door-enter',
        claves: 'visitante proveedor entrada salida',
      },
      {
        titulo: 'Bitácora',
        descripcion: 'Historial de movimientos y auditoría del sistema.',
        ruta: '/bitacora',
        icono: 'notebook',
        claves: 'historial auditoria log',
      },
      {
        titulo: 'Turnos',
        descripcion: 'Horarios de servicio y tolerancias.',
        ruta: '/turnos',
        icono: 'clock-hour-8',
        claves: 'horario rol 24x24 12x12',
      },
      {
        titulo: 'Entrega De Turno',
        descripcion: 'Relevo entre guardias con novedades, pendientes y equipo.',
        ruta: '/entrega-turno',
        icono: 'arrows-exchange',
        claves: 'relevo cambio turno novedades bitacora',
      },
      {
        titulo: 'Mensajes',
        descripcion: 'Comunicación directa con los guardias y avisos generales.',
        ruta: '/mensajes',
        icono: 'messages',
        claves: 'chat comunicacion aviso supervisor guardia',
      },
    ],
  },
  {
    id: 'monitoreo',
    titulo: 'Monitoreo',
    icono: 'radar-2',
    color: '#10d9a0',
    destinos: [
      {
        titulo: 'Supervisión En Vivo',
        descripcion: 'Mapa con la ubicación de los guardias cada 5 segundos.',
        ruta: '/monitoreo-vivo',
        icono: 'map-pin-bolt',
        claves: 'mapa gps tiempo real ubicacion en vivo',
      },
      {
        titulo: 'Alertas',
        descripcion: 'Puntos omitidos, fuera de tiempo, geocerca y pánico.',
        ruta: '/alertas',
        icono: 'bell-ringing',
        claves: 'panico sos alerta incumplimiento',
      },
      {
        titulo: 'Validación De Guardias',
        descripcion: 'Validación de guardias y rondines activos.',
        ruta: '/supervision',
        icono: 'device-desktop-analytics',
        claves: 'supervisor panel en vivo',
      },
    ],
  },
  {
    id: 'reportes',
    titulo: 'Reportes',
    icono: 'chart-donut-3',
    color: '#ffb020',
    destinos: [
      {
        titulo: 'Generador De Reportes',
        descripcion: 'Historial por guardia, incidencias y horas cumplidas.',
        ruta: '/reportes-operativos',
        icono: 'file-analytics',
        claves: 'pdf excel exportar horas servicio historial',
      },
      {
        titulo: 'Reportes Guardados',
        descripcion: 'Reportes generados anteriormente.',
        ruta: '/reportes',
        icono: 'report-analytics',
        claves: 'pdf excel exportar',
      },
    ],
  },
  {
    id: 'admin',
    titulo: 'Gestión',
    icono: 'settings-2',
    color: '#f472b6',
    destinos: [
      {
        titulo: 'Módulos',
        descripcion: 'Módulos habilitados en la plataforma.',
        ruta: '/modulos',
        icono: 'apps',
        permiso: [
          Permiso.CONSULTAR_MODULO,
          Permiso.AGREGAR_MODULO,
          Permiso.ACTUALIZAR_MODULO,
          Permiso.ELIMINAR_MODULO,
        ],
      },
      {
        titulo: 'Permisos',
        descripcion: 'Catálogo de permisos por módulo.',
        ruta: '/permisos',
        icono: 'key',
        permiso: [
          Permiso.CONSULTAR_PERMISOS,
          Permiso.AGREGAR_PERMISO,
          Permiso.ACTUALIZAR_PERMISO,
          Permiso.ELIMINAR_PERMISO,
        ],
      },
      {
        titulo: 'Roles',
        descripcion: 'Niveles de acceso del sistema.',
        ruta: '/roles',
        icono: 'user-shield',
        claves: 'perfil',
      },
      {
        titulo: 'Usuarios',
        descripcion: 'Cuentas de acceso al sistema y su rol.',
        ruta: '/usuarios',
        icono: 'users',
        permiso: permisosUsuarios,
        claves: 'personal guardia supervisor',
      },
      {
        titulo: 'Clientes',
        descripcion: 'Empresas y sitios a los que se da servicio.',
        ruta: '/clientes',
        icono: 'building-skyscraper',
        permiso: [
          Permiso.CONSULTA_ARRENDADORES,
          Permiso.ACTUALIZAR_ARRENDADORES,
          Permiso.AGREGAR_ARRENDADOR,
          Permiso.ELIMINAR_ARRENDADOR,
        ],
        claves: 'empresa sitio fraccionamiento',
      },
      {
        titulo: 'Personal De Seguridad',
        descripcion: 'Guardias con su C.U.I.P., turno y dispositivo.',
        ruta: '/personal',
        icono: 'shield-half',
        claves: 'guardia cuip plantilla elementos smartwatch',
      },
      {
        titulo: 'Sesiones Del Sistema',
        descripcion: 'Quién está conectado, desde dónde, y el historial de inicios de sesión.',
        ruta: '/sesiones',
        icono: 'plug-connected',
        claves: 'sesion ip login seguridad',
      },
      {
        titulo: 'Mi Perfil',
        descripcion: 'Tus datos y contraseña.',
        ruta: '/usuarios/perfil-usuario',
        icono: 'user-circle',
      },
    ],
  },
];
