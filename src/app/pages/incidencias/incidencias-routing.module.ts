import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ListaIncidenciasComponent } from './lista-incidencias/lista-incidencias.component';
import { AgregarIncidenciaComponent } from './agregar-incidencia/agregar-incidencia.component';

const routes: Routes = [
  {
    path: '',
    component: ListaIncidenciasComponent
  },
  {
    path: 'agregar-incidencia',
    component: AgregarIncidenciaComponent
  },
  {
    path: 'editar-incidencia/:idIncidencia',
    component: AgregarIncidenciaComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class IncidenciasRoutingModule { }
