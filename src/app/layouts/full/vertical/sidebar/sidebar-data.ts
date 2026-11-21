import { NavItem } from './nav-item/nav-item';
import { Permiso } from 'src/app/entities/permiso.enum';

const permisosArrendadores = [
  Permiso.CONSULTA_ARRENDADORES,
  Permiso.ACTUALIZAR_ARRENDADORES,
  Permiso.AGREGAR_ARRENDADOR,
  Permiso.ELIMINAR_ARRENDADOR,
];

const permisosInmuebles = [
  Permiso.CONSULTAR_INMUEBLES,
  Permiso.ACTUALIZAR_INMUEBLE,
  Permiso.AGREGAR_INMUEBLE,
  Permiso.ELIMINAR_INMUEBLE,
];

export const navItems: NavItem[] = [
  {
    navCap: 'Menú',
  },
  {
    displayName: 'Administración',
    iconName: 'box-multiple',
    route: '/menu-level',
    permission: [
      Permiso.CONSULTAR_MODULO,
      Permiso.AGREGAR_MODULO,
      Permiso.ACTUALIZAR_MODULO,
      Permiso.ELIMINAR_MODULO,
      Permiso.CONSULTAR_PERMISOS,
      Permiso.AGREGAR_PERMISO,
      Permiso.ACTUALIZAR_PERMISO,
      Permiso.ELIMINAR_PERMISO,
      Permiso.CONSULTAR_BITACORA,
    ],
    children: [
      {
        displayName: 'Módulos',
        route: '/modulos',
        permission: [
          Permiso.CONSULTAR_MODULO,
          Permiso.AGREGAR_MODULO,
          Permiso.ACTUALIZAR_MODULO,
          Permiso.ELIMINAR_MODULO,
        ],
      },
      {
        displayName: 'Permisos',
        route: '/permisos',
        permission: [
          Permiso.CONSULTAR_PERMISOS,
          Permiso.AGREGAR_PERMISO,
          Permiso.ACTUALIZAR_PERMISO,
          Permiso.ELIMINAR_PERMISO,
        ],
      },
      {
        displayName: 'Bitácora',
        route: '/bitacora',
      },
    ],
  },
  {
    displayName: 'Usuarios',
    iconName: 'users',
    route: '/menu-level',
    permission: [
      Permiso.CONSULTAR_USUARIO,
      Permiso.AGREGAR_USUARIO,
      Permiso.ACTUALIZAR_USUARIO,
      Permiso.ELIMINAR_USUARIO,
    ],
    children: [
      {
        displayName: 'Agregar Usuario',
        route: '/usuarios/agregar-usuario',
        permission: Permiso.AGREGAR_USUARIO,
      },
      {
        displayName: 'Lista Usuarios',
        route: '/usuarios',
        permission: Permiso.CONSULTAR_USUARIO,
      },
    ],
  },
  {
    displayName: 'Lista Clientes',
    iconName: 'address-book',
    permission: permisosArrendadores,
    route: '/menu-level',
    children: [
      {
        displayName: 'Agregar Cliente',
        route: '/clientes/agregar-cliente',
      },
      {
        displayName: 'Lista Clientes',
        route: '/clientes',
        permission: permisosArrendadores,
      },
    ],
  },
  {
    displayName: 'Roles',
    iconName: 'user-cog',
    route: '/menu-level',
    /* permission: [
      Permiso.CONSULTAR_ROLES,
      Permiso.AGREGAR_ROL,
      Permiso.ACTUALIZAR_ROL,
      Permiso.ELIMINAR_ROL,
    ], */
    children: [
      {
        displayName: 'Agregar Rol',
        route: '/roles/agregar-rol',
        /* permission: Permiso.AGREGAR_ROL, */
      },
      {
        displayName: 'Lista Roles',
        route: '/roles',
        /* permission: Permiso.CONSULTAR_ROLES, */
      },
    ],
  },
  {
    navCap: 'Operación',
  },
  {
    displayName: 'Rondines',
    iconName: 'route',
    route: '/menu-level',
    children: [
      {
        displayName: 'Agregar Rondín',
        route: '/rondines/agregar-rondin',
      },
      {
        displayName: 'Lista Rondines',
        route: '/rondines',
      },
    ],
  },
  {
    displayName: 'Incidencias',
    iconName: 'alert-triangle',
    route: '/menu-level',
    children: [
      {
        displayName: 'Agregar Incidencia',
        route: '/incidencias/agregar-incidencia',
      },
      {
        displayName: 'Lista Incidencias',
        route: '/incidencias',
      },
    ],
  },
  {
    displayName: 'Control de accesos',
    iconName: 'door-enter',
    route: '/menu-level',
    children: [
      {
        displayName: 'Agregar Acceso',
        route: '/accesos/agregar-acceso',
      },
      {
        displayName: 'Lista Accesos',
        route: '/accesos',
      },
    ],
  },
  {
    displayName: 'Supervisión',
    iconName: 'device-desktop-analytics',
    route: '/supervision',
  },
  {
    displayName: 'Reportes',
    iconName: 'report-analytics',
    route: '/reportes',
  },
  {
    displayName: 'Propiedades',
    iconName: 'map-pin',
    route: '/monitoreo',
    permission: [
      Permiso.CONSULTAR_ARRENDADORES_MAPA,
      ...permisosArrendadores,
    ],
  },
  {
    displayName: 'Lista Inmuebles',
    iconName: 'building',
    route: '/inmuebles',
    permission: permisosInmuebles,
  },
  {
    navCap: 'Ajustes',
  },
  {
    displayName: 'Perfil Usuario',
    iconName: 'user',
    route: '/usuarios/perfil-usuario',
  },
  {
    displayName: 'Cerrar Sesión',
    iconName: 'lock',
    route: '/login',
  },
];
