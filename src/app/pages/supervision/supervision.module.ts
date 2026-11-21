import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { DxButtonModule, DxDataGridModule, DxTextBoxModule, DxSelectBoxModule, DxDateBoxModule, DxNumberBoxModule, DxTextAreaModule } from 'devextreme-angular';
import { MaterialModule } from 'src/app/material.module';
import { HasPermissionDirective } from 'src/app/core/haspermission.directive';
import { SupervisionRoutingModule } from './supervision-routing.module';
import { ListaSupervisionComponent } from './lista-supervision/lista-supervision.component';

@NgModule({
  declarations: [ListaSupervisionComponent],
  imports: [
    DxTextBoxModule, DxSelectBoxModule, DxDateBoxModule, DxNumberBoxModule, DxTextAreaModule,
    CommonModule,
    SupervisionRoutingModule,
    MatIconModule,
    DxDataGridModule,
    DxButtonModule,
    MaterialModule,
    FormsModule,
    ReactiveFormsModule,
    HasPermissionDirective,
  ],
})
export class SupervisionModule {}
