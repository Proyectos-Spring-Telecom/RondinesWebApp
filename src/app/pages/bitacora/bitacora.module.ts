import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { DxButtonModule, DxDataGridModule } from 'devextreme-angular';
import { MaterialModule } from 'src/app/material.module';
import { BitacoraRoutingModule } from './bitacora-routing.module';
import { ListaBitacoraComponent } from './lista-bitacora/lista-bitacora.component';

@NgModule({
  declarations: [ListaBitacoraComponent],
  imports: [
    CommonModule,
    BitacoraRoutingModule,
    MatIconModule,
    DxDataGridModule,
    DxButtonModule,
    MaterialModule,
    FormsModule,
    ReactiveFormsModule,
  ],
})
export class BitacoraModule {}
