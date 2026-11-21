import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Routes, RouterModule } from '@angular/router';
import { TablerIconsModule } from 'angular-tabler-icons';
import { DxSelectBoxModule, DxTextBoxModule } from 'devextreme-angular';
import { Subscription, forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import {
  Alerta,
  AlertasService,
  MonitoreoVivoService,
  PosicionGuardia,
} from 'src/app/services/moduleService/sentinel-catalogos.service';
import { ThemeService } from 'src/app/services/theme.service';
import {
  cargarGoogleMaps,
  ESTILO_MAPA_CLARO,
  ESTILO_MAPA_OSCURO,
} from 'src/app/shared/sentinel/google-maps-loader';
import { stSwal } from 'src/app/shared/sentinel/st-swal';

const INTERVALO_MS = 5000;

const norm = (s: string) =>
  (s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

type Tono = 'ok' | 'warn' | 'danger' | 'muted';

/** Escapa texto del API antes de insertarlo como HTML. */
const esc = (v: unknown) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as any)[c]);

/**
 * Panel de supervisión en vivo: ubicación y estado de los guardias en
 * servicio sobre Google Maps, actualizado cada 5 segundos, con filtros
 * por guardia, zona y turno y alertas por incumplimiento.
 */
@Component({
  selector: 'app-monitoreo-vivo',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TablerIconsModule, DxTextBoxModule, DxSelectBoxModule],
  templateUrl: './monitoreo-vivo.component.html',
  styleUrl: './monitoreo-vivo.component.scss',
  encapsulation: ViewEncapsulation.None,
})
export class MonitoreoVivoComponent implements AfterViewInit, OnDestroy {
  @ViewChild('mapa') mapaRef?: ElementRef<HTMLDivElement>;

  posiciones: PosicionGuardia[] = [];
  alertas: Alerta[] = [];
  seleccionado: number | null = null;

  filtroZona = '';
  filtroTurno = '';
  filtroGuardia = '';
  enVivo = true;
  ultima?: Date;
  errorApi = false;
  errorMapa = '';
  vista: 'mapa' | 'lista' = 'mapa';

  private mapa: any;
  private gm: any;
  private marcadores = new Map<number, any>();
  private info: any;
  private recorrido: any;
  private timer?: ReturnType<typeof setInterval>;
  private temaSub?: Subscription;
  private encuadrado = false;

  constructor(
    private monitoreo: MonitoreoVivoService,
    private alertasSrv: AlertasService,
    private theme: ThemeService,
  ) {}

  ngAfterViewInit(): void {
    this.iniciarMapa();
    this.refrescar();
    this.timer = setInterval(() => this.enVivo && this.refrescar(), INTERVALO_MS);
    this.temaSub = this.theme.cambios$.subscribe(() => this.aplicarEstiloMapa());
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
    this.temaSub?.unsubscribe();
    this.marcadores.forEach((m) => m.setMap(null));
  }

  // ------------------------------------------------------------- Datos
  refrescar(): void {
    forkJoin({
      pos: this.monitoreo
        .posiciones({ zona: this.filtroZona || '', turno: this.filtroTurno || '' })
        .pipe(catchError(() => { this.errorApi = true; return of(null); })),
      al: this.alertasSrv.listar({ estado: 'Nueva' }).pipe(catchError(() => of([] as Alerta[]))),
    }).subscribe(({ pos, al }) => {
      if (pos) {
        this.errorApi = false;
        this.posiciones = pos.filter((p) => p.latitud != null && p.longitud != null);
      }
      this.alertas = al.slice(0, 20);
      this.ultima = new Date();
      this.pintarMarcadores();
    });
  }

  get filtradas(): PosicionGuardia[] {
    const g = norm(this.filtroGuardia);
    return this.posiciones.filter(
      (p) =>
        (!this.filtroZona || p.zona === this.filtroZona) &&
        (!this.filtroTurno || p.turno === this.filtroTurno) &&
        (!g || norm(p.guardia).includes(g)),
    );
  }

  get zonas(): string[] {
    return [...new Set(this.posiciones.map((p) => p.zona).filter(Boolean))].sort();
  }

  get turnos(): string[] {
    return [...new Set(this.posiciones.map((p) => p.turno).filter(Boolean))].sort();
  }

  get resumen() {
    const f = this.filtradas;
    return {
      total: f.length,
      ronda: f.filter((p) => this.tono(p.estado) === 'ok').length,
      detenidos: f.filter((p) => this.tono(p.estado) === 'warn').length,
      sinSenal: f.filter((p) => this.tono(p.estado) === 'muted').length,
      panico: f.filter((p) => this.tono(p.estado) === 'danger').length,
    };
  }

  get alertaPanico(): Alerta | undefined {
    return this.alertas.find((a) => /panico|sos/i.test(norm(a.tipo)));
  }

  tono(estado: string): Tono {
    const e = norm(estado);
    if (/panico|sos|emerg/.test(e)) return 'danger';
    if (/sin senal|desconect|offline/.test(e)) return 'muted';
    if (/deten|inactiv|retras|fuera/.test(e)) return 'warn';
    return 'ok';
  }

  colorTono(t: Tono): string {
    return { ok: '#10d9a0', warn: '#ffb020', danger: '#ff5d73', muted: '#8b95b8' }[t];
  }

  iniciales(n: string): string {
    return (n ?? '').split(' ').filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toUpperCase();
  }

  // -------------------------------------------------------------- Mapa
  private async iniciarMapa(): Promise<void> {
    try {
      this.gm = await cargarGoogleMaps();
      if (!this.mapaRef) return;
      this.mapa = new this.gm.Map(this.mapaRef.nativeElement, {
        center: { lat: 18.9242, lng: -99.2216 }, // Cuernavaca, Mor.
        zoom: 13,
        disableDefaultUI: true,
        zoomControl: true,
        fullscreenControl: true,
        gestureHandling: 'greedy',
        styles: this.estiloActual(),
      });
      this.info = new this.gm.InfoWindow();
      this.pintarMarcadores();
    } catch (e: any) {
      this.errorMapa = 'No se pudo cargar Google Maps. Se muestra la vista de lista.';
      this.vista = 'lista';
    }
  }

  private estiloActual() {
    return this.theme.getTheme() === 'dark' ? ESTILO_MAPA_OSCURO : ESTILO_MAPA_CLARO;
  }

  private aplicarEstiloMapa(): void {
    this.mapa?.setOptions({ styles: this.estiloActual() });
  }

  private icono(p: PosicionGuardia, activo: boolean): any {
    const c = this.colorTono(this.tono(p.estado));
    const ini = this.iniciales(p.guardia);
    const r = activo ? 22 : 18;
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${r * 2 + 12}" height="${r * 2 + 20}" viewBox="0 0 ${r * 2 + 12} ${r * 2 + 20}">
        <circle cx="${r + 6}" cy="${r + 6}" r="${r + 5}" fill="${c}" opacity=".25"/>
        <path d="M${r + 6} ${r * 2 + 18} l-7 -10 h14 z" fill="${c}"/>
        <circle cx="${r + 6}" cy="${r + 6}" r="${r}" fill="${c}" stroke="#fff" stroke-width="3"/>
        <text x="${r + 6}" y="${r + 11}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="${activo ? 14 : 12}" fill="#fff">${ini}</text>
      </svg>`;
    return {
      url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg),
      anchor: new this.gm.Point(r + 6, r * 2 + 18),
    };
  }

  private pintarMarcadores(): void {
    if (!this.mapa || !this.gm) return;
    const visibles = new Set<number>();
    for (const p of this.filtradas) {
      visibles.add(p.idGuardia);
      const pos = { lat: Number(p.latitud), lng: Number(p.longitud) };
      const activo = this.seleccionado === p.idGuardia;
      let m = this.marcadores.get(p.idGuardia);
      if (!m) {
        m = new this.gm.Marker({ map: this.mapa, position: pos, title: p.guardia });
        m.addListener('click', () => this.seleccionar(p.idGuardia));
        this.marcadores.set(p.idGuardia, m);
      } else {
        m.setPosition(pos);
        m.setMap(this.mapa);
      }
      m.setIcon(this.icono(p, activo));
      m.setZIndex(activo ? 999 : this.tono(p.estado) === 'danger' ? 900 : 1);
    }
    this.marcadores.forEach((m, id) => !visibles.has(id) && m.setMap(null));

    if (!this.encuadrado && this.filtradas.length) {
      const b = new this.gm.LatLngBounds();
      this.filtradas.forEach((p) => b.extend({ lat: Number(p.latitud), lng: Number(p.longitud) }));
      this.mapa.fitBounds(b, 80);
      if (this.filtradas.length === 1) this.mapa.setZoom(16);
      this.encuadrado = true;
    }
  }

  seleccionar(id: number): void {
    this.seleccionado = this.seleccionado === id ? null : id;
    const p = this.posiciones.find((x) => x.idGuardia === id);
    this.pintarMarcadores();
    this.recorrido?.setMap(null);
    if (!p || !this.mapa || this.seleccionado === null) {
      this.info?.close();
      return;
    }
    this.mapa.panTo({ lat: Number(p.latitud), lng: Number(p.longitud) });
    this.info.setContent(`
      <div class="mv-info">
        <strong>${esc(p.guardia)}</strong>
        <span>${esc(p.estado)}${p.rondin ? ' · ' + esc(p.rondin) : ''}</span>
        <small>${esc(p.zona)} · ${esc(p.turno)}</small>
        ${p.ultimaLectura ? `<small>Última lectura: ${esc(p.ultimaLectura)}</small>` : ''}
      </div>`);
    this.info.open({ map: this.mapa, anchor: this.marcadores.get(id) });

    // Recorrido del turno
    this.monitoreo.recorrido(id).pipe(catchError(() => of([]))).subscribe((pts) => {
      if (!pts.length || this.seleccionado !== id) return;
      this.recorrido = new this.gm.Polyline({
        map: this.mapa,
        path: pts.map((x) => ({ lat: Number(x.latitud), lng: Number(x.longitud) })),
        strokeColor: '#b3264f',
        strokeOpacity: 0.9,
        strokeWeight: 4,
        icons: [{ icon: { path: this.gm.SymbolPath.FORWARD_CLOSED_ARROW, scale: 2.5 }, offset: '100%', repeat: '80px' }],
      });
    });
  }

  aplicarFiltros(): void {
    this.encuadrado = false;
    this.pintarMarcadores();
  }

  // ----------------------------------------------------------- Alertas
  atender(a: Alerta): void {
    stSwal
      .fire({
        icon: 'warning',
        title: a.titulo || 'Atender alerta',
        html: `<p style="margin:0 0 8px">${esc(a.descripcion)}</p><small>${esc(a.guardia)} · ${esc(a.zona)}</small>`,
        input: 'textarea',
        inputPlaceholder: 'Acciones tomadas (opcional)…',
        showCancelButton: true,
        confirmButtonText: 'Marcar Como Atendida',
        cancelButtonText: 'Cancelar',
      })
      .then((r: any) => {
        if (!r.isConfirmed) return;
        this.alertasSrv.atender(a.id, 'Atendida', r.value).subscribe({
          next: () => {
            this.alertas = this.alertas.filter((x) => x.id !== a.id);
          },
          error: () => stSwal.fire({ icon: 'error', title: 'No Se Pudo Actualizar La Alerta' }),
        });
      });
  }

  iconoAlerta(tipo: string): string {
    const t = norm(tipo);
    if (/panico|sos/.test(t)) return 'urgent';
    if (/omit/.test(t)) return 'map-pin-off';
    if (/tiempo|retras/.test(t)) return 'clock-exclamation';
    if (/geocerca/.test(t)) return 'fence';
    if (/senal/.test(t)) return 'wifi-off';
    return 'alert-triangle';
  }
}

export const MonitoreoVivoRoutes: Routes = [{ path: '', component: MonitoreoVivoComponent }];
