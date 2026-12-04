import { Routes } from '@angular/router';
import { BlankComponent } from './layouts/blank/blank.component';
import { FullComponent } from './layouts/full/full.component';
import { AuthGuard } from './pages/authentication/side-login/Guard/auth.guard';
import { NoAuthGuard } from './pages/authentication/side-login/Guard/no-auth.guard';

export const routes: Routes = [
  // Redirección inicial al login
  { path: '', pathMatch: 'full', redirectTo: '/login' },

  {
    path: '',
    component: BlankComponent,
    canActivate: [NoAuthGuard],
    children: [
      {
        path: '',
        loadChildren: () =>
          import('./pages/authentication/authentication.routes').then(
            (m) => m.AuthenticationRoutes
          ),
      },
    ],
  },

  {
    path: '',
    component: FullComponent,
    canActivate: [AuthGuard],      // Protege el componente padre
    canActivateChild: [AuthGuard], // Protege cada ruta hija individualmente
    children: [
      {
        path: '',
        redirectTo: '/starter',
        pathMatch: 'full',
      },
      {
        path: 'starter',
        loadChildren: () =>
          import('./pages/pages.routes').then((m) => m.PagesRoutes),
      },
      {
        path: 'permisos',
        loadChildren: () =>
          import('./pages/permisos/permisos.module').then((m) => m.PermisosModule),
      },
      {
        path: 'bitacora',
        loadChildren: () =>
          import('./pages/bitacora/bitacora.module').then((m) => m.BitacoraModule),
      },
      {
        path: 'modulos',
        loadChildren: () =>
          import('./pages/modulos/modulos.module').then((m) => m.ModulosModule),
      },
      {
        path: 'roles',
        loadChildren: () =>
          import('./pages/roles/roles.module').then((m) => m.RolesModule),
      },
      {
        path: 'usuarios',
        loadChildren: () =>
          import('./pages/usuarios/usuarios.module').then((m) => m.UsuariosModule),
      },
      {
        path: 'clientes',
        loadChildren: () =>
          import('./pages/clientes/clientes.module').then((m) => m.ClientesModule),
      },
      {
        path: 'sample-page',
        loadChildren: () =>
          import('./pages/pages.routes').then((m) => m.PagesRoutes),
      },
      {
        path: 'monitoreo',
        loadChildren: () =>
          import('./pages/monitoreo/monitoreo.module').then((m) => m.MonitoreoModule),
      },
      {
        path: 'inmuebles',
        loadChildren: () =>
          import('./pages/inmuebles/inmuebles.module').then((m) => m.InmueblesModule),
      },
      {
        path: 'rondines',
        loadChildren: () =>
          import('./pages/rondines/rondines.module').then((m) => m.RondinesModule),
      },
      {
        path: 'incidencias',
        loadChildren: () =>
          import('./pages/incidencias/incidencias.module').then((m) => m.IncidenciasModule),
      },
      {
        path: 'accesos',
        loadChildren: () =>
          import('./pages/accesos/accesos.module').then((m) => m.AccesosModule),
      },
      {
        path: 'supervision',
        loadChildren: () =>
          import('./pages/supervision/supervision.module').then((m) => m.SupervisionModule),
      },
      {
        path: 'reportes',
        loadChildren: () =>
          import('./pages/reportes/reportes.module').then((m) => m.ReportesModule),
      },
      // ---- Módulos Rondines ----
      {
        path: 'puntos-control',
        loadChildren: () =>
          import('./pages/puntos-control/puntos-control.component').then((m) => m.PuntosControlRoutes),
      },
      {
        path: 'personal',
        loadChildren: () =>
          import('./pages/personal/personal.component').then((m) => m.PersonalRoutes),
      },
      {
        path: 'turnos',
        loadChildren: () =>
          import('./pages/turnos/turnos.component').then((m) => m.TurnosRoutes),
      },
      {
        path: 'monitoreo-vivo',
        loadChildren: () =>
          import('./pages/monitoreo-vivo/monitoreo-vivo.component').then((m) => m.MonitoreoVivoRoutes),
      },
      {
        path: 'alertas',
        loadChildren: () =>
          import('./pages/alertas/alertas.component').then((m) => m.AlertasRoutes),
      },
      {
        path: 'reportes-operativos',
        loadChildren: () =>
          import('./pages/reportes-operativos/reportes-operativos.component').then((m) => m.ReportesOperativosRoutes),
      },
      {
        path: 'entrega-turno',
        loadChildren: () =>
          import('./pages/entrega-turno/entrega-turno.component').then((m) => m.EntregaTurnoRoutes),
      },
      {
        path: 'mensajes',
        loadChildren: () =>
          import('./pages/mensajes/mensajes.component').then((m) => m.MensajesRoutes),
      },
      {
        path: 'sesiones',
        loadChildren: () =>
          import('./pages/sesiones/sesiones.component').then((m) => m.SesionesRoutes),
      },
    ],
  },

  { path: '**', redirectTo: '/login' },
];
