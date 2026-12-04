import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Routes } from '@angular/router';
import { TablerIconsModule } from 'angular-tabler-icons';
import { DxDataGridModule, DxDateBoxModule, DxTextBoxModule } from 'devextreme-angular';
import {
  SesionActiva,
  SesionesService,
} from 'src/app/services/moduleService/sentinel-catalogos.service';
import { stSwal } from 'src/app/shared/sentinel/st-swal';

const esc = (v: unknown) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as any)[c]);

/**
 * Control de accesos y sesiones: sesiones activas con IP y dispositivo,
 * cierre remoto e historial de ingresos al sistema.
 */
@Component({
  selector: 'app-sesiones',
  standalone: true,
  imports: [CommonModule, FormsModule, TablerIconsModule, DxDataGridModule, DxDateBoxModule, DxTextBoxModule],
  templateUrl: './sesiones.component.html',
  styleUrl: './sesiones.component.scss',
  encapsulation: ViewEncapsulation.None,
})
export class SesionesComponent implements OnInit {
  activas: SesionActiva[] = [];
  historial: any[] = [];
  cargando = true;
  cargandoHist = false;
  error = false;
  errorHist = false;
  pestana: 'activas' | 'historial' = 'activas';

  fechaInicio = new Date(Date.now() - 6 * 864e5).toISOString().slice(0, 10);
  fechaFin = new Date().toISOString().slice(0, 10);
  usuario = '';

  constructor(private api: SesionesService) {}

  ngOnInit(): void {
    this.cargarActivas();
  }

  cargarActivas(): void {
    this.cargando = true;
    this.api.activas().subscribe({
      next: (s) => {
        this.activas = s;
        this.error = false;
        this.cargando = false;
      },
      error: () => {
        this.error = true;
        this.cargando = false;
      },
    });
  }

  cargarHistorial(): void {
    this.cargandoHist = true;
    this.api
      .historial({ fechaInicio: this.fechaInicio, fechaFin: this.fechaFin, usuario: this.usuario })
      .subscribe({
        next: (h) => {
          this.historial = h.map((x, i) => ({ id: x.id ?? i + 1, ...x }));
          this.errorHist = false;
          this.cargandoHist = false;
        },
        error: () => {
          this.historial = [];
          this.errorHist = true;
          this.cargandoHist = false;
        },
      });
  }

  cambiar(p: 'activas' | 'historial'): void {
    this.pestana = p;
    if (p === 'historial' && !this.historial.length) this.cargarHistorial();
  }

  get porRol(): { rol: string; n: number }[] {
    const m = new Map<string, number>();
    this.activas.forEach((s) => m.set(s.rol || 'Sin rol', (m.get(s.rol || 'Sin rol') ?? 0) + 1));
    return [...m.entries()].map(([rol, n]) => ({ rol, n }));
  }

  tonoEvento(v: string): string {
    if (/fall|bloque|denegad|expir/i.test(v ?? '')) return 'danger';
    if (/inicio|login|ingreso/i.test(v ?? '')) return 'ok';
    return 'muted';
  }

  filtro = '';

  get activasFiltradas(): SesionActiva[] {
    const q = this.filtro.trim().toLowerCase();
    if (!q) return this.activas;
    return this.activas.filter((s: any) => [s.usuario, s.rol, s.ip, s.dispositivo].some((v) => String(v ?? '').toLowerCase().includes(q)));
  }

  /** Sesiones abiertas desde una computadora (panel web). */
  get enWeb(): number {
    return this.activas.filter((s) => this.icono(s.dispositivo) === 'device-laptop').length;
  }

  get conteoEventos(): { ok: number; fallo: number; otro: number } {
    const r = { ok: 0, fallo: 0, otro: 0 };
    this.historial.forEach((h) => {
      const t = this.tonoEvento(h.evento);
      if (t === 'ok') r.ok++;
      else if (t === 'danger') r.fallo++;
      else r.otro++;
    });
    return r;
  }

  iniciales(nombre: string): string {
    const p = String(nombre ?? '').trim().split(/\s+/).filter(Boolean);
    return ((p[0]?.[0] ?? '') + (p[1]?.[0] ?? '')).toUpperCase() || '?';
  }

  icono(d: string): string {
    const s = (d ?? '').toLowerCase();
    if (/watch|reloj/.test(s)) return 'device-watch';
    if (/android|iphone|ios|movil|mobile/.test(s)) return 'device-mobile';
    if (/ipad|tablet/.test(s)) return 'device-tablet';
    return 'device-laptop';
  }

  cerrar(s: SesionActiva): void {
    stSwal
      .fire({
        icon: 'warning',
        title: 'Cerrar Sesión Remota',
        html: `Se cerrará la sesión de <b>${esc(s.usuario)}</b><br><small>${esc(s.dispositivo)} · ${esc(s.ip)}</small>`,
        showCancelButton: true,
        confirmButtonText: 'Cerrar Sesión',
        confirmButtonColor: '#ff5d73',
        cancelButtonText: 'Cancelar',
      })
      .then((r: any) => {
        if (!r.isConfirmed) return;
        this.api.cerrar(s.id).subscribe({
          next: () => (this.activas = this.activas.filter((x) => x.id !== s.id)),
          error: () => stSwal.fire({ icon: 'error', title: 'No Se Pudo Cerrar La Sesión' }),
        });
      });
  }
}

export const SesionesRoutes: Routes = [{ path: '', component: SesionesComponent }];
