import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { DxDataGridComponent } from 'devextreme-angular';
import CustomStore from 'devextreme/data/custom_store';
import { lastValueFrom } from 'rxjs';
import { routeAnimation } from 'src/app/pipe/module-open.animation';
import { ReportesService } from 'src/app/services/moduleService/reportes.service';
import Swal from 'sweetalert2';
import { mapReporteApiToGridRow } from '../reportes-list.mapper';

@Component({
  selector: 'app-lista-reportes',
  templateUrl: './lista-reportes.component.html',
  styleUrl: './lista-reportes.component.scss',
  standalone: false,
  animations: [routeAnimation],
})
export class ListaReportesComponent implements OnInit {
  public paginaActual: number = 1;
  public totalRegistros: number = 0;
  public pageSize: number = 20;
  public totalPaginas: number = 0;
  public mensajeAgrupar: string =
    'Arrastre un encabezado de columna aquí para agrupar por esa columna';
  public listaReportes: any;
  public showFilterRow: boolean = true;
  public showHeaderFilter: boolean = true;
  public loading: boolean = false;
  @ViewChild(DxDataGridComponent, { static: false }) dataGrid: DxDataGridComponent;
  public autoExpandAllGroups: boolean = true;
  isGrouped: boolean = false;
  public paginaActualData: any[] = [];
  public filtroActivo: string = '';
  public filtrosForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private reportesService: ReportesService
  ) {}

  ngOnInit() {
    this.filtrosForm = this.fb.group({
      fechaInicio: [null],
      fechaFin: [null],
      guardia: [''],
      zona: [''],
      tipo: [''],
    });
    this.setupDataSource();
  }

  aplicarFiltros() {
    this.setupDataSource();
    this.dataGrid?.instance?.refresh();
  }

  private descargarBlob(blob: Blob, nombreArchivo: string): void {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nombreArchivo;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  exportarPdf(rowData: any) {
    this.reportesService.exportarPdf(rowData.id).subscribe(
      (blob) => {
        this.descargarBlob(blob, `reporte-${rowData.id}.pdf`);
        Swal.fire({
          title: '¡Exportación Exitosa!',
          text: 'El reporte PDF se descargó correctamente.',
          icon: 'success',
          background: '#141a21',
          color: '#ffffff',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'Confirmar',
        });
      },
      (error) => {
        Swal.fire({
          title: '¡Ops!',
          text: error?.error?.message ?? 'No se pudo exportar el PDF.',
          icon: 'error',
          background: '#141a21',
          color: '#ffffff',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'Confirmar',
        });
      }
    );
  }

  exportarExcel(rowData: any) {
    this.reportesService.exportarExcel(rowData.id).subscribe(
      (blob) => {
        this.descargarBlob(blob, `reporte-${rowData.id}.xlsx`);
        Swal.fire({
          title: '¡Exportación Exitosa!',
          text: 'El reporte Excel se descargó correctamente.',
          icon: 'success',
          background: '#141a21',
          color: '#ffffff',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'Confirmar',
        });
      },
      (error) => {
        Swal.fire({
          title: '¡Ops!',
          text: error?.error?.message ?? 'No se pudo exportar el Excel.',
          icon: 'error',
          background: '#141a21',
          color: '#ffffff',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'Confirmar',
        });
      }
    );
  }

  onPageIndexChanged(e: any) {
    const pageIndex = e.component.pageIndex();
    this.paginaActual = pageIndex + 1;
    e.component.refresh();
  }

  setupDataSource() {
    this.loading = true;
    const filtros = this.filtrosForm?.value ?? {};

    this.listaReportes = new CustomStore({
      key: 'id',
      load: async (loadOptions: any) => {
        const take = Number(loadOptions?.take) || this.pageSize || 10;
        const skip = Number(loadOptions?.skip) || 0;
        const page = Math.floor(skip / take) + 1;

        try {
          const resp: any = await lastValueFrom(
            this.reportesService.obtenerReportesData(page, take)
          );
          this.loading = false;

          let rows: any[] = Array.isArray(resp?.data) ? resp.data : [];
          const meta = resp?.paginated || {};
          const totalRegistros =
            toNum(meta.total) ?? toNum(resp?.total) ?? rows.length;
          const paginaActual = toNum(meta.page) ?? toNum(resp?.page) ?? page;
          const totalPaginas =
            toNum(meta.lastPage) ??
            toNum(resp?.pages) ??
            Math.max(1, Math.ceil(totalRegistros / take));

          let dataTransformada = rows.map(mapReporteApiToGridRow);

          if (filtros.guardia) {
            const q = String(filtros.guardia).toLowerCase();
            dataTransformada = dataTransformada.filter((r) =>
              r.guardia.toLowerCase().includes(q)
            );
          }
          if (filtros.zona) {
            const q = String(filtros.zona).toLowerCase();
            dataTransformada = dataTransformada.filter((r) =>
              r.zona.toLowerCase().includes(q)
            );
          }
          if (filtros.tipo) {
            const q = String(filtros.tipo).toLowerCase();
            dataTransformada = dataTransformada.filter((r) =>
              r.tipo.toLowerCase().includes(q)
            );
          }
          if (filtros.fechaInicio) {
            dataTransformada = dataTransformada.filter(
              (r) => String(r.fecha) >= String(filtros.fechaInicio)
            );
          }
          if (filtros.fechaFin) {
            dataTransformada = dataTransformada.filter(
              (r) => String(r.fecha) <= String(filtros.fechaFin)
            );
          }

          this.totalRegistros = totalRegistros;
          this.paginaActual = paginaActual;
          this.totalPaginas = totalPaginas;
          this.paginaActualData = dataTransformada;

          const hayFiltros =
            filtros.guardia ||
            filtros.zona ||
            filtros.tipo ||
            filtros.fechaInicio ||
            filtros.fechaFin;

          return {
            data: dataTransformada,
            totalCount: hayFiltros ? dataTransformada.length : totalRegistros,
          };
        } catch (err) {
          this.loading = false;
          console.error('Error en la solicitud de datos:', err);
          return { data: [], totalCount: 0 };
        }
      },
    });

    function toNum(v: any): number | null {
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    }
  }

  onGridOptionChanged(e: any) {
    if (e.fullName !== 'searchPanel.text') return;

    const grid = this.dataGrid?.instance;
    const q = (e.value ?? '').toString().trim().toLowerCase();

    if (!q) {
      this.filtroActivo = '';
      grid?.option('dataSource', this.listaReportes);
      return;
    }
    this.filtroActivo = q;

    let columnas: any[] = [];
    try {
      const colsOpt = grid?.option('columns');
      if (Array.isArray(colsOpt) && colsOpt.length) columnas = colsOpt;
    } catch {}
    if (!columnas.length && grid?.getVisibleColumns) {
      columnas = grid.getVisibleColumns();
    }

    const dataFields: string[] = columnas
      .map((c: any) => c?.dataField)
      .filter((df: any) => typeof df === 'string' && df.trim().length > 0);

    const getByPath = (obj: any, path: string) => {
      if (!obj || !path) return undefined;
      return path.split('.').reduce((acc, key) => acc?.[key], obj);
    };

    const normalizar = (val: any): string => {
      if (val === null || val === undefined) return '';
      if (typeof val === 'string') return val.toLowerCase();
      return String(val).toLowerCase();
    };

    const dataFiltrada = (this.paginaActualData || []).filter((row: any) =>
      dataFields.some((df) => normalizar(getByPath(row, df)).includes(q))
    );

    grid?.option('dataSource', dataFiltrada);
  }

  toggleExpandGroups() {
    const groupedColumns = this.dataGrid.instance
      .getVisibleColumns()
      .filter((col) => (col.groupIndex ?? -1) >= 0);
    if (groupedColumns.length === 0) {
      Swal.fire({
        background: '#141a21',
        color: '#ffffff',
        title: '¡Ops!',
        text: 'Debes arrastar un encabezado de una columna para expandir o contraer grupos.',
        icon: 'warning',
        showCancelButton: false,
        confirmButtonColor: '#3085d6',
        confirmButtonText: 'Entendido',
        allowOutsideClick: false,
      });
    } else {
      this.autoExpandAllGroups = !this.autoExpandAllGroups;
      this.dataGrid.instance.refresh();
    }
  }

  limpiarCampos() {
    this.filtrosForm.reset({
      fechaInicio: '',
      fechaFin: '',
      guardia: '',
      zona: '',
      tipo: '',
    });
    this.dataGrid.instance.clearGrouping();
    this.dataGrid.instance.pageIndex(0);
    this.setupDataSource();
    this.dataGrid.instance.refresh();
    this.isGrouped = false;
  }
}
