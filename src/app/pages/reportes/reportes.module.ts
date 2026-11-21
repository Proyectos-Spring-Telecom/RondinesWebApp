import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { DxButtonModule, DxDataGridModule, DxTextBoxModule, DxSelectBoxModule, DxDateBoxModule, DxNumberBoxModule, DxTextAreaModule } from 'devextreme-angular';
import { MaterialModule } from 'src/app/material.module';
import { HasPermissionDirective } from 'src/app/core/haspermission.directive';
import { ReportesRoutingModule } from './reportes-routing.module';
import { ListaReportesComponent } from './lista-reportes/lista-reportes.component';

@NgModule({
  declarations: [ListaReportesComponent],
  imports: [
    DxTextBoxModule, DxSelectBoxModule, DxDateBoxModule, DxNumberBoxModule, DxTextAreaModule,
    CommonModule,
    ReportesRoutingModule,
    MatIconModule,
    DxDataGridModule,
    DxButtonModule,
    MaterialModule,
    FormsModule,
    ReactiveFormsModule,
    HasPermissionDirective,
  ],
})
export class ReportesModule {}
