import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IncidenciasRoutingModule } from './incidencias-routing.module';
import { MatIconModule } from '@angular/material/icon';
import { DxButtonModule, DxDataGridModule, DxTextBoxModule, DxSelectBoxModule, DxDateBoxModule, DxNumberBoxModule, DxTextAreaModule } from 'devextreme-angular';
import { ListaIncidenciasComponent } from './lista-incidencias/lista-incidencias.component';
import { AgregarIncidenciaComponent } from './agregar-incidencia/agregar-incidencia.component';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MaterialModule } from 'src/app/material.module';
import { HasPermissionDirective } from 'src/app/core/haspermission.directive';

@NgModule({
  declarations: [
    ListaIncidenciasComponent,
    AgregarIncidenciaComponent
  ],
  imports: [
    DxTextBoxModule, DxSelectBoxModule, DxDateBoxModule, DxNumberBoxModule, DxTextAreaModule,
    CommonModule,
    IncidenciasRoutingModule,
    MatIconModule,
    DxDataGridModule,
    DxButtonModule,
    ReactiveFormsModule,
    FormsModule,
    MaterialModule,
    HasPermissionDirective
  ]
})
export class IncidenciasModule { }
