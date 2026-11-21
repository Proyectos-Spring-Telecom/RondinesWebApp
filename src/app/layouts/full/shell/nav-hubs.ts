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
        titulo: 'Nuevo Rondín',
        descripcion: 'Programa una ruta con sus puntos de control.',
        ruta: '/rondines/agregar-rondin',
        icono: 'route-2',
        claves: 'agregar crear',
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
        titulo: 'Reportar Incidencia',
        descripcion: 'Registra un incidente con hora, lugar y foto.',
        ruta: '/incidencias/agregar-incidencia',
        icono: 'alert-octagon',
        claves: 'agregar crear',
      },
      {
        titulo: 'Control De Accesos',
        descripcion: 'Entradas y salidas de visitantes y proveedores.',
        ruta: '/accesos',
        icono: 'door-enter',
        claves: 'visitante proveedor entrada salida',
      },
      {
        titulo: 'Registrar Acceso',
        descripcion: 'Captura una entrada o salida en la caseta.',
        ruta: '/accesos/agregar-acceso',
        icono: 'id-badge-2',
        claves: 'agregar crear gafete',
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
      {
        titulo: 'Bitácora',
        descripcion: 'Historial de movimientos y auditoría del sistema.',
        ruta: '/bitacora',
        icono: 'notebook',
        claves: 'historial auditoria log',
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
        titulo: 'Nuevo Usuario',
        descripcion: 'Alta de personal con su rol y datos.',
        ruta: '/usuarios/agregar-usuario',
        icono: 'user-plus',
        permiso: Permiso.AGREGAR_USUARIO,
        claves: 'agregar alta',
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
        titulo: 'Turnos',
        descripcion: 'Horarios de servicio y tolerancias.',
        ruta: '/turnos',
        icono: 'clock-hour-8',
        claves: 'horario rol 24x24 12x12',
      },
      {
        titulo: 'Sesiones Y Accesos',
        descripcion: 'Sesiones activas, IP y cierre remoto.',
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
