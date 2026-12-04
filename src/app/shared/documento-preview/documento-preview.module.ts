import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { DocumentoPreviewComponent } from './documento-preview.component';

@NgModule({
  declarations: [DocumentoPreviewComponent],
  imports: [CommonModule, MatIconModule],
  exports: [DocumentoPreviewComponent],
})
export class DocumentoPreviewModule {}
