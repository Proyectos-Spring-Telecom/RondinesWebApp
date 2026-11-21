import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AccesosRoutingModule } from './accesos-routing.module';
import { MatIconModule } from '@angular/material/icon';
import { DxButtonModule, DxDataGridModule, DxTextBoxModule, DxSelectBoxModule, DxDateBoxModule, DxNumberBoxModule, DxTextAreaModule } from 'devextreme-angular';
import { ListaAccesosComponent } from './lista-accesos/lista-accesos.component';
import { AgregarAccesoComponent } from './agregar-acceso/agregar-acceso.component';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MaterialModule } from 'src/app/material.module';
import { HasPermissionDirective } from 'src/app/core/haspermission.directive';

@NgModule({
  declarations: [
    ListaAccesosComponent,
    AgregarAccesoComponent
  ],
  imports: [
    DxTextBoxModule, DxSelectBoxModule, DxDateBoxModule, DxNumberBoxModule, DxTextAreaModule,
    CommonModule,
    AccesosRoutingModule,
    MatIconModule,
    DxDataGridModule,
    DxButtonModule,
    ReactiveFormsModule,
    FormsModule,
    MaterialModule,
    HasPermissionDirective
  ]
})
export class AccesosModule { }
