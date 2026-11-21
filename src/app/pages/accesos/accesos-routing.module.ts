import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ListaAccesosComponent } from './lista-accesos/lista-accesos.component';
import { AgregarAccesoComponent } from './agregar-acceso/agregar-acceso.component';

const routes: Routes = [
  {
    path: '',
    component: ListaAccesosComponent
  },
  {
    path: 'agregar-acceso',
    component: AgregarAccesoComponent
  },
  {
    path: 'editar-acceso/:idAcceso',
    component: AgregarAccesoComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AccesosRoutingModule { }
