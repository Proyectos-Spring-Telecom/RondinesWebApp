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
    ],
  },

  { path: '**', redirectTo: '/login' },
];
