import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-documento-preview',
  templateUrl: './documento-preview.component.html',
  styleUrl: './documento-preview.component.scss',
  standalone: false,
})
export class DocumentoPreviewComponent {
  @Input() visible = false;
  @Input() titulo = '';
  @Input() subtitulo = '';
  @Input() eyebrow = 'Documento';
  @Input() url = '';

  @Output() closed = new EventEmitter<void>();

  safeUrl: SafeResourceUrl | null = null;

  constructor(private sanitizer: DomSanitizer) {}

  /** Se fuerza cuando la URL no dice el tipo (archivo local blob:). */
  imagenForzada = false;

  abrir(url: string, titulo: string, subtitulo = '', esImagen?: boolean): void {
    if (!url?.trim()) return;
    this.url = url.trim();
    this.titulo = titulo;
    this.subtitulo = subtitulo;
    this.imagenForzada = !!esImagen;
    this.safeUrl = this.esImagen(this.url)
      ? null
      : this.sanitizer.bypassSecurityTrustResourceUrl(this.url);
    this.visible = true;
  }

  cerrar(): void {
    this.visible = false;
    this.safeUrl = null;
    this.url = '';
    this.closed.emit();
  }

  esImagen(url: string): boolean {
    if (this.imagenForzada && url === this.url) return true;
    if (/^data:image\//i.test(url ?? '')) return true;
    return /\.(png|jpe?g|gif|webp|jfif)(\?|$|#)/i.test(url ?? '');
  }

  esPdf(url: string): boolean {
    return /\.pdf(\?|$)/i.test(url ?? '') || (url ?? '').includes('pdf');
  }

  iconoArchivo(url: string, nombre: string): string {
    const ref = `${url} ${nombre}`.toLowerCase();
    if (this.esImagen(url)) return 'fa-file-image-o';
    if (this.esPdf(url) || ref.includes('pdf')) return 'fa-file-pdf-o';
    return 'fa-file-o';
  }
}
