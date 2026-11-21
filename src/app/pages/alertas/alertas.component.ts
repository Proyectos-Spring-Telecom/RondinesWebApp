import { Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Routes } from '@angular/router';
import { TablerIconsModule } from 'angular-tabler-icons';
import { DxSelectBoxModule, DxTextBoxModule } from 'devextreme-angular';
import {
  Alerta,
  AlertasService,
} from 'src/app/services/moduleService/sentinel-catalogos.service';
import { stSwal } from 'src/app/shared/sentinel/st-swal';

const norm = (s: string) =>
  (s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const esc = (v: unknown) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as any)[c]);

interface TipoInfo {
  clave: string;
  titulo: string;
  icono: string;
  color: string;
}

/** Catálogo de tipos de alerta que genera el sistema (PDF: alertas por incumplimiento). */
export const TIPOS_ALERTA: TipoInfo[] = [
  { clave: 'PANICO', titulo: 'Botón De Pánico', icono: 'urgent', color: '#ff3b5c' },
  { clave: 'PUNTO_OMITIDO', titulo: 'Punto Omitido', icono: 'map-pin-off', color: '#ffb020' },
  { clave: 'FUERA_DE_TIEMPO', titulo: 'Fuera De Tiempo', icono: 'clock-exclamation', color: '#f97316' },
  { clave: 'GEOCERCA', titulo: 'Salida De Geocerca', icono: 'fence', color: 'var(--st-brand)' },
  { clave: 'SIN_SENAL', titulo: 'Sin Señal', icono: 'wifi-off', color: '#8b95b8' },
  { clave: 'INCIDENCIA', titulo: 'Incidencia', icono: 'alert-triangle', color: '#22d3ee' },
];

/** Centro de alertas: seguimiento y atención de incumplimientos y emergencias. */
@Component({
  selector: 'app-alertas',
  standalone: true,
  imports: [CommonModule, FormsModule, TablerIconsModule, DxTextBoxModule, DxSelectBoxModule],
  templateUrl: './alertas.component.html',
  styleUrl: './alertas.component.scss',
  encapsulation: ViewEncapsulation.None,
})
export class AlertasComponent implements OnInit, OnDestroy {
  alertas: Alerta[] = [];
  cargando = true;
  error = false;
  tipos = TIPOS_ALERTA;

  fTipo = '';
  fEstado = 'pendientes';
  fPrioridad = '';
  readonly prioridades = [
    { valor: '', texto: 'Toda Prioridad' },
    { valor: 'Alta', texto: 'Alta' },
    { valor: 'Media', texto: 'Media' },
    { valor: 'Baja', texto: 'Baja' },
  ];
  fTexto = '';

  private timer?: ReturnType<typeof setInterval>;

  constructor(private api: AlertasService) {}

  ngOnInit(): void {
    this.cargar();
    this.timer = setInterval(() => this.cargar(true), 15000);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  cargar(silencioso = false): void {
    if (!silencioso) this.cargando = true;
    this.api.listar().subscribe({
      next: (a) => {
        this.alertas = a;
        this.error = false;
        this.cargando = false;
      },
      error: () => {
        this.error = true;
        this.cargando = false;
      },
    });
  }

  info(tipo: string): TipoInfo {
    const t = norm(tipo).replace(/\s+/g, '_').toUpperCase();
    return (
      this.tipos.find((x) => x.clave === t || norm(x.titulo) === norm(tipo)) ?? {
        clave: tipo,
        titulo: tipo,
        icono: 'bell',
        color: '#22d3ee',
      }
    );
  }

  esPendiente(a: Alerta): boolean {
    return !/atendid|cerrad|resuel/.test(norm(a.estado));
  }

  get filtradas(): Alerta[] {
    const q = norm(this.fTexto);
    return this.alertas.filter(
      (a) =>
        (!this.fTipo || this.info(a.tipo).clave === this.fTipo) &&
        (!this.fPrioridad || a.prioridad === this.fPrioridad) &&
        (this.fEstado === 'todas' ||
          (this.fEstado === 'pendientes' ? this.esPendiente(a) : !this.esPendiente(a))) &&
        (!q || norm(`${a.titulo} ${a.descripcion} ${a.guardia} ${a.zona}`).includes(q)),
    );
  }

  get kpis() {
    const p = this.alertas.filter((a) => this.esPendiente(a));
    return [
      { etiqueta: 'Pendientes', valor: p.length, icono: 'bell-ringing', color: '#ff5d73' },
      { etiqueta: 'Prioridad Alta', valor: p.filter((a) => a.prioridad === 'Alta').length, icono: 'flame', color: '#ffb020' },
      { etiqueta: 'En Atención', valor: this.alertas.filter((a) => /atencion/.test(norm(a.estado))).length, icono: 'progress', color: 'var(--st-brand)' },
      { etiqueta: 'Atendidas', valor: this.alertas.length - p.length, icono: 'circle-check', color: '#10d9a0' },
    ];
  }

  conteoTipo(clave: string): number {
    return this.alertas.filter((a) => this.esPendiente(a) && this.info(a.tipo).clave === clave).length;
  }

  tomar(a: Alerta): void {
    this.api.atender(a.id, 'En atención').subscribe({
      next: () => (a.estado = 'En atención'),
      error: () => stSwal.fire({ icon: 'error', title: 'No Se Pudo Actualizar La Alerta' }),
    });
  }

  cerrar(a: Alerta): void {
    stSwal
      .fire({
        icon: 'question',
        title: 'Cerrar Alerta',
        html: `<b>${esc(a.titulo || this.info(a.tipo).titulo)}</b><br><small>${esc(a.guardia)} · ${esc(a.zona)}</small>`,
        input: 'textarea',
        inputPlaceholder: 'Describe las acciones tomadas…',
        inputValidator: (v: string) => (!v?.trim() ? 'Escribe qué se hizo para atenderla.' : null),
        showCancelButton: true,
        confirmButtonText: 'Marcar Como Atendida',
        cancelButtonText: 'Cancelar',
      })
      .then((r: any) => {
        if (!r.isConfirmed) return;
        this.api.atender(a.id, 'Atendida', r.value).subscribe({
          next: () => (a.estado = 'Atendida'),
          error: () => stSwal.fire({ icon: 'error', title: 'No Se Pudo Cerrar La Alerta' }),
        });
      });
  }

  mapa(a: Alerta): string | null {
    return a.latitud != null && a.longitud != null
      ? `https://www.google.com/maps?q=${a.latitud},${a.longitud}`
      : null;
  }
}

export const AlertasRoutes: Routes = [{ path: '', component: AlertasComponent }];
