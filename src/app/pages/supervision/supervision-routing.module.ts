import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ListaSupervisionComponent } from './lista-supervision/lista-supervision.component';

const routes: Routes = [
  {
    path: '',
    component: ListaSupervisionComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SupervisionRoutingModule {}
