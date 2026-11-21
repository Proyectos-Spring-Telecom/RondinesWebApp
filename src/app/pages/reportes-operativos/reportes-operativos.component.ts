import { Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Routes } from '@angular/router';
import { TablerIconsModule } from 'angular-tabler-icons';
import { DxDataGridComponent, DxDataGridModule, DxDateBoxModule, DxTextBoxModule } from 'devextreme-angular';
import { NgApexchartsModule } from 'ng-apexcharts';
import { Subscription } from 'rxjs';
import {
  ReportesOperativosService,
  TipoReporte,
} from 'src/app/services/moduleService/sentinel-catalogos.service';
import { ThemeService } from 'src/app/services/theme.service';
import { exportarGridExcel, exportarGridPdf } from 'src/app/shared/sentinel/grid-export';
import { stSwal } from 'src/app/shared/sentinel/st-swal';

interface Columna {
  campo: string;
  titulo: string;
  tipo?: 'number' | 'chip' | 'evidencia' | 'porcentaje';
}

interface DefReporte {
  id: TipoReporte;
  titulo: string;
  descripcion: string;
  icono: string;
  color: string;
  columnas: Columna[];
  /** Campo por el que se agrupa la gráfica y valor a sumar (o conteo). */
  graficaPor: string;
  graficaValor?: string;
}

const REPORTES: DefReporte[] = [
  {
    id: 'rondines',
    titulo: 'Historial De Rondines',
    descripcion: 'Rondines por guardia con fecha, zona, duración y puntos registrados.',
    icono: 'route',
    color: '#22d3ee',
    graficaPor: 'guardia',
    columnas: [
      { campo: 'fecha', titulo: 'Fecha' },
      { campo: 'guardia', titulo: 'Guardia' },
      { campo: 'ruta', titulo: 'Ruta' },
      { campo: 'zona', titulo: 'Zona' },
      { campo: 'turno', titulo: 'Turno' },
      { campo: 'horaInicio', titulo: 'Inicio' },
      { campo: 'horaFin', titulo: 'Fin' },
      { campo: 'duracionMin', titulo: 'Duración (Min)', tipo: 'number' },
      { campo: 'puntosRegistrados', titulo: 'Puntos', tipo: 'number' },
      { campo: 'cumplimiento', titulo: 'Cumplimiento', tipo: 'porcentaje' },
      { campo: 'estado', titulo: 'Estado', tipo: 'chip' },
    ],
  },
  {
    id: 'incidencias',
    titulo: 'Incidencias Con Evidencia',
    descripcion: 'Frecuencia de incidencias por tipo, zona y nivel de riesgo, con su evidencia.',
    icono: 'alert-triangle',
    color: '#ff5d73',
    graficaPor: 'tipo',
    columnas: [
      { campo: 'fecha', titulo: 'Fecha' },
      { campo: 'tipo', titulo: 'Tipo' },
      { campo: 'zona', titulo: 'Zona' },
      { campo: 'guardia', titulo: 'Guardia' },
      { campo: 'nivelRiesgo', titulo: 'Riesgo', tipo: 'chip' },
      { campo: 'estado', titulo: 'Estado', tipo: 'chip' },
      { campo: 'descripcion', titulo: 'Descripción' },
      { campo: 'evidencia', titulo: 'Evidencia', tipo: 'evidencia' },
    ],
  },
  {
    id: 'horas-servicio',
    titulo: 'Horas De Servicio',
    descripcion: 'Horas programadas contra horas cumplidas por guardia, retardos y faltas.',
    icono: 'clock-check',
    color: '#10d9a0',
    graficaPor: 'guardia',
    graficaValor: 'horasCumplidas',
    columnas: [
      { campo: 'guardia', titulo: 'Guardia' },
      { campo: 'cuip', titulo: 'C.U.I.P.' },
      { campo: 'turno', titulo: 'Turno' },
      { campo: 'horasProgramadas', titulo: 'Programadas (H)', tipo: 'number' },
      { campo: 'horasCumplidas', titulo: 'Cumplidas (H)', tipo: 'number' },
      { campo: 'retardos', titulo: 'Retardos', tipo: 'number' },
      { campo: 'faltas', titulo: 'Faltas', tipo: 'number' },
      { campo: 'cumplimiento', titulo: 'Cumplimiento', tipo: 'porcentaje' },
    ],
  },
];

const iso = (d: Date) => d.toISOString().slice(0, 10);

@Component({
  selector: 'app-reportes-operativos',
  standalone: true,
  imports: [CommonModule, FormsModule, TablerIconsModule, DxDataGridModule, DxDateBoxModule, DxTextBoxModule, NgApexchartsModule],
  templateUrl: './reportes-operativos.component.html',
  styleUrl: './reportes-operativos.component.scss',
  encapsulation: ViewEncapsulation.None,
})
export class ReportesOperativosComponent implements OnInit, OnDestroy {
  @ViewChild(DxDataGridComponent) grid?: DxDataGridComponent;

  reportes = REPORTES;
  actual: DefReporte = REPORTES[0];
  filas: any[] = [];
  cargando = false;
  generado = false;
  error = '';
  grafica: any = null;

  fechaInicio = iso(new Date(Date.now() - 6 * 864e5));
  fechaFin = iso(new Date());
  guardia = '';
  zona = '';
  turno = '';

  private temaSub?: Subscription;

  constructor(private api: ReportesOperativosService, private theme: ThemeService) {}

  ngOnInit(): void {
    this.generar();
    this.temaSub = this.theme.cambios$.subscribe(() => this.construirGrafica());
  }

  ngOnDestroy(): void {
    this.temaSub?.unsubscribe();
  }

  elegir(r: DefReporte): void {
    if (this.actual.id === r.id) return;
    this.actual = r;
    this.filas = [];
    this.grafica = null;
    this.generar();
  }

  rango(dias: number): void {
    this.fechaFin = iso(new Date());
    this.fechaInicio = iso(new Date(Date.now() - (dias - 1) * 864e5));
    this.generar();
  }

  generar(): void {
    if (this.fechaInicio > this.fechaFin) {
      stSwal.fire({ icon: 'warning', title: 'Rango De Fechas No Válido', text: 'La fecha inicial debe ser anterior a la final.' });
      return;
    }
    this.cargando = true;
    this.error = '';
    this.api
      .generar(this.actual.id, {
        fechaInicio: this.fechaInicio,
        fechaFin: this.fechaFin,
        guardia: this.guardia,
        zona: this.zona,
        turno: this.turno,
      })
      .subscribe({
        next: (f) => {
          this.filas = f.map((x, i) => ({ id: x.id ?? i + 1, ...x }));
          this.cargando = false;
          this.generado = true;
          this.construirGrafica();
        },
        error: (e) => {
          this.filas = [];
          this.grafica = null;
          this.cargando = false;
          this.generado = true;
          this.error =
            e?.status === 404
              ? `El endpoint /reportes/${this.actual.id} aún no existe en el API.`
              : 'No fue posible generar el reporte.';
        },
      });
  }

  get resumen(): { etiqueta: string; valor: string | number }[] {
    const f = this.filas;
    const prom = (c: string) =>
      f.length ? Math.round(f.reduce((a, x) => a + Number(x[c] ?? 0), 0) / f.length) : 0;
    const suma = (c: string) => Math.round(f.reduce((a, x) => a + Number(x[c] ?? 0), 0) * 10) / 10;
    switch (this.actual.id) {
      case 'rondines':
        return [
          { etiqueta: 'Rondines', valor: f.length },
          { etiqueta: 'Guardias', valor: new Set(f.map((x) => x.guardia)).size },
          { etiqueta: 'Duración Prom.', valor: `${prom('duracionMin')} min` },
          { etiqueta: 'Cumplimiento Prom.', valor: `${prom('cumplimiento')}%` },
        ];
      case 'incidencias':
        return [
          { etiqueta: 'Incidencias', valor: f.length },
          { etiqueta: 'Riesgo Alto', valor: f.filter((x) => /alto|critic/i.test(x.nivelRiesgo ?? '')).length },
          { etiqueta: 'Con Evidencia', valor: f.filter((x) => !!x.evidencia && x.evidencia !== '—').length },
          { etiqueta: 'Zonas Afectadas', valor: new Set(f.map((x) => x.zona)).size },
        ];
      default:
        return [
          { etiqueta: 'Guardias', valor: f.length },
          { etiqueta: 'Horas Programadas', valor: suma('horasProgramadas') },
          { etiqueta: 'Horas Cumplidas', valor: suma('horasCumplidas') },
          { etiqueta: 'Retardos', valor: suma('retardos') },
        ];
    }
  }

  private construirGrafica(): void {
    if (!this.filas.length) {
      this.grafica = null;
      return;
    }
    const grupos = new Map<string, number>();
    for (const f of this.filas) {
      const k = String(f[this.actual.graficaPor] ?? '—');
      const v = this.actual.graficaValor ? Number(f[this.actual.graficaValor] ?? 0) : 1;
      grupos.set(k, (grupos.get(k) ?? 0) + v);
    }
    const datos = [...grupos.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12);
    const oscuro = this.theme.getTheme() === 'dark';
    this.grafica = {
      series: [{ name: this.actual.graficaValor ? 'Horas' : 'Total', data: datos.map((d) => Math.round(d[1] * 10) / 10) }],
      chart: {
        type: 'bar',
        height: 280,
        background: 'transparent',
        foreColor: oscuro ? '#a9b1d6' : '#46507a',
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        toolbar: { show: false },
      },
      colors: [this.actual.color],
      plotOptions: { bar: { borderRadius: 8, columnWidth: '50%', distributed: false } },
      dataLabels: { enabled: false },
      xaxis: { categories: datos.map((d) => d[0]), axisBorder: { show: false }, axisTicks: { show: false } },
      grid: { borderColor: oscuro ? 'rgba(148,163,255,.12)' : 'rgba(30,41,89,.08)', strokeDashArray: 4 },
      tooltip: { theme: oscuro ? 'dark' : 'light' },
      fill: { type: 'gradient', gradient: { shade: 'light', type: 'vertical', opacityFrom: 1, opacityTo: 0.6 } },
    };
  }

  tono(campo: string, v: any): string {
    const s = String(v ?? '').toLowerCase();
    if (/alto|critic|omit|incumpl|falta/.test(s)) return 'danger';
    if (/medio|retras|curso|pendien|abiert/.test(s)) return 'warn';
    if (/bajo|complet|cerrad|atendid|finaliz/.test(s)) return 'ok';
    return 'muted';
  }

  tonoPct(v: number): string {
    return v >= 90 ? 'ok' : v >= 70 ? 'warn' : 'danger';
  }

  esUrl(v: any): boolean {
    return typeof v === 'string' && /^https?:\/\//.test(v);
  }

  async exportar(tipo: 'excel' | 'pdf'): Promise<void> {
    const inst = this.grid?.instance;
    if (!inst || !this.filas.length) {
      stSwal.fire({ icon: 'info', title: 'Genera El Reporte Antes De Exportar' });
      return;
    }
    const titulo = `${this.actual.titulo} ${this.fechaInicio} A ${this.fechaFin}`;
    tipo === 'excel' ? await exportarGridExcel(inst, titulo) : await exportarGridPdf(inst, titulo);
  }
}

export const ReportesOperativosRoutes: Routes = [{ path: '', component: ReportesOperativosComponent }];
