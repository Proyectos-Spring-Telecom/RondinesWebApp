import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RondinesRoutingModule } from './rondines-routing.module';
import { MatIconModule } from '@angular/material/icon';
import { DxButtonModule, DxDataGridModule, DxTextBoxModule, DxSelectBoxModule, DxDateBoxModule, DxNumberBoxModule, DxTextAreaModule } from 'devextreme-angular';
import { ListaRondinesComponent } from './lista-rondines/lista-rondines.component';
import { AgregarRondinComponent } from './agregar-rondin/agregar-rondin.component';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MaterialModule } from 'src/app/material.module';
import { HasPermissionDirective } from 'src/app/core/haspermission.directive';

import { StMapPickerComponent } from 'src/app/shared/sentinel/st-map-picker.component';

@NgModule({
  declarations: [
    ListaRondinesComponent,
    AgregarRondinComponent
  ],
  imports: [
    DxTextBoxModule, DxSelectBoxModule, DxDateBoxModule, DxNumberBoxModule, DxTextAreaModule,
    CommonModule,
    RondinesRoutingModule,
    MatIconModule,
    DxDataGridModule,
    DxButtonModule,
    ReactiveFormsModule,
    FormsModule,
    MaterialModule,
    HasPermissionDirective,
    StMapPickerComponent
  ]
})
export class RondinesModule { }
