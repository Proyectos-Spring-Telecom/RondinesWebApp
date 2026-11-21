import { Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TablerIconsModule } from 'angular-tabler-icons';
import { NgApexchartsModule } from 'ng-apexcharts';
import { forkJoin, of, Subscription } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { AuthenticationService } from 'src/app/services/auth.service';
import { ThemeService } from 'src/app/services/theme.service';
import { RondinesService } from 'src/app/services/moduleService/rondines.service';
import { IncidenciasService } from 'src/app/services/moduleService/incidencias.service';
import { AccesosService } from 'src/app/services/moduleService/accesos.service';
import { SupervisionService } from 'src/app/services/moduleService/supervision.service';
import { mapRondinApiToGridRow, RondinGridRow } from '../rondines/rondines-list.mapper';
import { IncidenciaGridRow, mapIncidenciaApiToGridRow } from '../incidencias/incidencias-list.mapper';
import { AccesoGridRow, mapAccesoApiToGridRow } from '../accesos/accesos-list.mapper';
import { mapSupervisionApiToGridRow, SupervisionGridRow } from '../supervision/supervision-list.mapper';

/** Extrae el arreglo de una respuesta del API ({data: []} | [] | {items: []}). */
function filas(resp: any): any[] {
  if (Array.isArray(resp)) return resp;
  if (Array.isArray(resp?.data)) return resp.data;
  if (Array.isArray(resp?.items)) return resp.items;
  if (Array.isArray(resp?.data?.items)) return resp.data.items;
  return [];
}

const norm = (s: string) =>
  (s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

interface Kpi {
  etiqueta: string;
  valor: number | string;
  pie: string;
  icono: string;
  color: string;
  ruta: string;
}

interface Alerta {
  titulo: string;
  detalle: string;
  hora: string;
  nivel: 'danger' | 'warn' | 'info';
  icono: string;
  ruta: string;
}

/**
 * Centro de mando: panorama operativo del día (rondines, incidencias,
 * accesos y supervisión) con alertas y accesos rápidos.
 */
@Component({
  selector: 'app-starter',
  standalone: true,
  imports: [CommonModule, RouterModule, TablerIconsModule, NgApexchartsModule],
  templateUrl: './starter.component.html',
  styleUrl: './starter.component.scss',
  encapsulation: ViewEncapsulation.None,
})
export class StarterComponent implements OnInit, OnDestroy {
  cargando = true;
  nombre = '';
  ahora = new Date();
  ultimaActualizacion?: Date;

  rondines: RondinGridRow[] = [];
  incidencias: IncidenciaGridRow[] = [];
  accesos: AccesoGridRow[] = [];
  supervision: SupervisionGridRow[] = [];

  kpis: Kpi[] = [];
  alertas: Alerta[] = [];
  cumplimiento = 0;
  rondinesActivos = 0;

  donut: any = null;
  barras: any = null;

  readonly accionesRapidas = [
    { titulo: 'Programar Rondín', icono: 'route-2', ruta: '/rondines/agregar-rondin', color: '#22d3ee' },
    { titulo: 'Reportar Incidencia', icono: 'alert-octagon', ruta: '/incidencias/agregar-incidencia', color: '#ff5d73' },
    { titulo: 'Registrar Acceso', icono: 'id-badge-2', ruta: '/accesos/agregar-acceso', color: '#10d9a0' },
    { titulo: 'Mapa En Vivo', icono: 'radar-2', ruta: '/monitoreo-vivo', color: 'var(--st-brand)' },
    { titulo: 'Generar Reporte', icono: 'file-analytics', ruta: '/reportes-operativos', color: '#ffb020' },
    { titulo: 'Alta De Guardia', icono: 'user-plus', ruta: '/personal', color: '#f472b6' },
  ];

  private intervalo?: ReturnType<typeof setInterval>;
  private reloj?: ReturnType<typeof setInterval>;
  private temaSub?: Subscription;

  constructor(
    private auth: AuthenticationService,
    private theme: ThemeService,
    private rondinesSrv: RondinesService,
    private incidenciasSrv: IncidenciasService,
    private accesosSrv: AccesosService,
    private supervisionSrv: SupervisionService,
  ) {}

  ngOnInit(): void {
    const u: any = this.auth.getUser();
    this.nombre = u?.nombre ?? '';
    this.cargar();
    // Refresco automático cada 30 s (el panel de supervisión en vivo va a 5 s).
    this.intervalo = setInterval(() => this.cargar(true), 30000);
    this.reloj = setInterval(() => (this.ahora = new Date()), 1000);
    this.temaSub = this.theme.cambios$.subscribe(() => this.construirGraficas());
  }

  ngOnDestroy(): void {
    this.temaSub?.unsubscribe();
    if (this.intervalo) clearInterval(this.intervalo);
    if (this.reloj) clearInterval(this.reloj);
  }

  get saludo(): string {
    const h = this.ahora.getHours();
    if (h < 12) return 'Buenos días';
    if (h < 19) return 'Buenas tardes';
    return 'Buenas noches';
  }

  get turno(): string {
    const h = this.ahora.getHours();
    if (h >= 7 && h < 15) return 'Turno matutino';
    if (h >= 15 && h < 23) return 'Turno vespertino';
    return 'Turno nocturno';
  }

  cargar(silencioso = false): void {
    if (!silencioso) this.cargando = true;
    const seguro = <T>(obs: any, mapper: (x: any) => T) =>
      obs.pipe(
        map((r: any) => filas(r).map(mapper)),
        catchError(() => of([] as T[])),
      );

    forkJoin({
      rondines: seguro(this.rondinesSrv.obtenerRondines(), mapRondinApiToGridRow),
      incidencias: seguro(this.incidenciasSrv.obtenerIncidencias(), mapIncidenciaApiToGridRow),
      accesos: seguro(this.accesosSrv.obtenerAccesos(), mapAccesoApiToGridRow),
      supervision: seguro(this.supervisionSrv.obtenerSupervision(), mapSupervisionApiToGridRow),
    }).subscribe((r: any) => {
      this.rondines = r.rondines;
      this.incidencias = r.incidencias;
      this.accesos = r.accesos;
      this.supervision = r.supervision;
      this.calcular();
      this.cargando = false;
      this.ultimaActualizacion = new Date();
    });
  }

  private calcular(): void {
    const estado = (r: RondinGridRow) => norm(r.estado);
    const completados = this.rondines.filter((r) => /complet|finaliz|cerrad/.test(estado(r))).length;
    this.rondinesActivos = this.rondines.filter((r) => /curso|activo|inicia/.test(estado(r))).length;
    const omitidos = this.rondines.filter((r) => /omit|retras|incumpl|vencid/.test(estado(r)));
    const total = this.rondines.length;
    this.cumplimiento = total ? Math.round((completados / total) * 100) : 0;

    const abiertas = this.incidencias.filter((i) => !/cerrad|resuel|atendid/.test(norm(i.estado)));
    const criticas = abiertas.filter((i) => /alto|critic|grave/.test(norm(i.nivelRiesgo)));
    const entradas = this.accesos.filter((a) => /entrada/.test(norm(a.tipoRegistro))).length;
    const pendientes = this.supervision.filter((s) => /pendien/.test(norm(s.estado))).length;

    this.kpis = [
      {
        etiqueta: 'Rondines En Curso',
        valor: this.rondinesActivos,
        pie: `${total} programados · ${completados} completados`,
        icono: 'route',
        color: '#22d3ee',
        ruta: '/rondines',
      },
      {
        etiqueta: 'Incidencias Abiertas',
        valor: abiertas.length,
        pie: `${criticas.length} de riesgo alto`,
        icono: 'alert-triangle',
        color: '#ff5d73',
        ruta: '/incidencias',
      },
      {
        etiqueta: 'Accesos Registrados',
        valor: this.accesos.length,
        pie: `${entradas} entradas · ${this.accesos.length - entradas} salidas`,
        icono: 'door-enter',
        color: '#10d9a0',
        ruta: '/accesos',
      },
      {
        etiqueta: 'Por Supervisar',
        valor: pendientes,
        pie: `${this.supervision.length} actividades en total`,
        icono: 'radar-2',
        color: 'var(--st-brand)',
        ruta: '/supervision',
      },
    ];

    // Alertas: incumplimientos de rondín + incidencias críticas abiertas
    this.alertas = [
      ...omitidos.slice(0, 4).map<Alerta>((r) => ({
        titulo: `Rondín ${r.estado.toLowerCase()}`,
        detalle: `${r.ruta} · ${r.guardia}`,
        hora: r.fechaInicio,
        nivel: 'warn',
        icono: 'clock-exclamation',
        ruta: '/rondines',
      })),
      ...criticas.slice(0, 4).map<Alerta>((i) => ({
        titulo: i.tipo,
        detalle: `${i.zona} · ${i.guardia}`,
        hora: i.fecha,
        nivel: 'danger',
        icono: 'urgent',
        ruta: '/incidencias',
      })),
    ];

    this.construirGraficas();
  }

  private construirGraficas(): void {
    const oscuro = this.theme.getTheme() === 'dark';
    const texto = oscuro ? '#a9b1d6' : '#46507a';
    const base = {
      chart: { background: 'transparent', foreColor: texto, fontFamily: 'Plus Jakarta Sans, sans-serif', toolbar: { show: false } },
      theme: { mode: oscuro ? 'dark' : 'light' },
      grid: { borderColor: oscuro ? 'rgba(148,163,255,.12)' : 'rgba(30,41,89,.08)', strokeDashArray: 4 },
      legend: { position: 'bottom', fontWeight: 600 },
      dataLabels: { enabled: false },
      tooltip: { theme: oscuro ? 'dark' : 'light' },
    };

    // Donut: incidencias por tipo
    const porTipo = new Map<string, number>();
    this.incidencias.forEach((i) => porTipo.set(i.tipo, (porTipo.get(i.tipo) ?? 0) + 1));
    const tipos = [...porTipo.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
    this.donut = tipos.length
      ? {
          ...base,
          series: tipos.map((t) => t[1]),
          labels: tipos.map((t) => t[0]),
          chart: { ...base.chart, type: 'donut', height: 300 },
          colors: ['#ff5d73', '#ffb020', '#b3264f', '#22d3ee', '#10d9a0', '#f472b6'],
          stroke: { width: 0 },
          plotOptions: {
            pie: {
              donut: {
                size: '72%',
                labels: { show: true, total: { show: true, label: 'Total', color: texto } },
              },
            },
          },
        }
      : null;

    // Barras: rondines por zona (completados vs pendientes)
    const zonas = new Map<string, { ok: number; pend: number }>();
    this.rondines.forEach((r) => {
      const z = zonas.get(r.zona) ?? { ok: 0, pend: 0 };
      /complet|finaliz|cerrad/.test(norm(r.estado)) ? z.ok++ : z.pend++;
      zonas.set(r.zona, z);
    });
    const zs = [...zonas.entries()].slice(0, 8);
    this.barras = zs.length
      ? {
          ...base,
          series: [
            { name: 'Completados', data: zs.map((z) => z[1].ok) },
            { name: 'Pendientes', data: zs.map((z) => z[1].pend) },
          ],
          chart: { ...base.chart, type: 'bar', height: 300, stacked: true },
          colors: ['#10d9a0', '#681330'],
          plotOptions: { bar: { borderRadius: 8, columnWidth: '46%' } },
          xaxis: { categories: zs.map((z) => z[0]), axisBorder: { show: false }, axisTicks: { show: false } },
          yaxis: { labels: { formatter: (v: number) => Math.round(v).toString() } },
        }
      : null;
  }

  get anilloEstilo(): string {
    return `conic-gradient(#10d9a0 ${this.cumplimiento * 3.6}deg, rgba(255, 255, 255, .18) 0deg)`;
  }

  get ultimasIncidencias(): IncidenciaGridRow[] {
    return this.incidencias.slice(0, 6);
  }

  nivelClase(nivel: string): string {
    const n = norm(nivel);
    if (/alto|critic|grave/.test(n)) return 'danger';
    if (/medio|moder/.test(n)) return 'warn';
    if (/bajo|leve/.test(n)) return 'ok';
    return 'muted';
  }
}
