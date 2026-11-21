import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ListaRondinesComponent } from './lista-rondines/lista-rondines.component';
import { AgregarRondinComponent } from './agregar-rondin/agregar-rondin.component';

const routes: Routes = [
  {
    path: '',
    component: ListaRondinesComponent
  },
  {
    path: 'agregar-rondin',
    component: AgregarRondinComponent
  },
  {
    path: 'editar-rondin/:idRondin',
    component: AgregarRondinComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RondinesRoutingModule { }
