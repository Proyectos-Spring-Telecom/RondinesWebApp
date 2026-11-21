import { Component, OnInit, ViewChild } from '@angular/core';
import { DxDataGridComponent } from 'devextreme-angular';
import CustomStore from 'devextreme/data/custom_store';
import { lastValueFrom } from 'rxjs';
import { routeAnimation } from 'src/app/pipe/module-open.animation';
import { BitacoraService } from 'src/app/services/moduleService/bitacora.service';
import Swal from 'sweetalert2';
import {
  BitacoraGridRow,
  mapBitacoraPaginatedItemToRow,
} from '../bitacora-list.mapper';

@Component({
  selector: 'app-lista-bitacora',
  templateUrl: './lista-bitacora.component.html',
  styleUrls: ['./lista-bitacora.component.scss'],
  standalone: false,
  animations: [routeAnimation],
})
export class ListaBitacoraComponent implements OnInit {
  public listaBitacora: any;
  public showFilterRow = true;
  public showHeaderFilter = true;
  public mensajeAgrupar =
    'Arrastre un encabezado de columna aquí para agrupar por esa columna';
  public loading = false;
  public paginaActual = 1;
  public totalRegistros = 0;
  public pageSize = 20;
  public totalPaginas = 0;
  public paginaActualData: BitacoraGridRow[] = [];
  public filtroActivo = '';
  public isGrouped = false;
  public autoExpandAllGroups = true;

  @ViewChild(DxDataGridComponent, { static: false })
  dataGrid: DxDataGridComponent;

  constructor(private bitacoraService: BitacoraService) { }

  ngOnInit(): void {
    this.setupDataSource();
  }

  limpiarCampos(): void {
    this.filtroActivo = '';
    this.dataGrid?.instance?.clearGrouping();
    this.isGrouped = false;
    this.setupDataSource();
    this.dataGrid?.instance?.refresh();
  }

  toggleExpandGroups(): void {
    const groupedColumns = this.dataGrid.instance
      .getVisibleColumns()
      .filter((col) => (col.groupIndex ?? -1) >= 0);
    if (groupedColumns.length === 0) {
      void Swal.fire({
        background: '#141a21',
        color: '#ffffff',
        title: '¡Ops!',
        text: 'Debes arrastrar un encabezado de una columna para expandir o contraer grupos.',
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

  setupDataSource(): void {
    this.loading = true;

    this.listaBitacora = new CustomStore({
      key: 'id',
      load: async (loadOptions: any) => {
        const take = Number(loadOptions?.take) || this.pageSize || 20;
        const skip = Number(loadOptions?.skip) || 0;
        const page = Math.floor(skip / take) + 1;

        try {
          const resp = await lastValueFrom(
            this.bitacoraService.obtenerBitacoraPaginada(page, take),
          );
          this.loading = false;

          const rows = Array.isArray(resp?.data) ? resp.data : [];
          const meta = resp?.paginated || { total: 0, page: 1, lastPage: 1 };
          const totalRegistros = toNum(meta.total) ?? rows.length;
          const paginaActual = toNum(meta.page) ?? page;
          const totalPaginas =
            toNum(meta.lastPage) ??
            Math.max(1, Math.ceil(totalRegistros / take));

          const dataTransformada = rows.map(mapBitacoraPaginatedItemToRow);

          this.totalRegistros = totalRegistros;
          this.paginaActual = paginaActual;
          this.totalPaginas = totalPaginas;
          this.paginaActualData = dataTransformada;

          return {
            data: dataTransformada,
            totalCount: totalRegistros,
          };
        } catch (error) {
          this.loading = false;
          console.error('Error al cargar bitácora:', error);
          return { data: [], totalCount: 0 };
        }
      },
    });

    function toNum(v: any): number | null {
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    }
  }

  onGridOptionChanged(e: any): void {
    if (e.fullName !== 'searchPanel.text') return;

    const grid = this.dataGrid?.instance;
    const q = (e.value ?? '').toString().trim().toLowerCase();

    if (!q) {
      this.filtroActivo = '';
      grid?.option('dataSource', this.listaBitacora);
      return;
    }
    this.filtroActivo = q;

    let columnas: any[] = [];
    try {
      const colsOpt = grid?.option('columns');
      if (Array.isArray(colsOpt) && colsOpt.length) columnas = colsOpt;
    } catch { }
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
      if (Array.isArray(val)) return val.map(normalizar).join(' ');
      return String(val).toLowerCase();
    };

    const dataFiltrada = (this.paginaActualData || []).filter((row) => {
      const hitEnColumnas = dataFields.some((df) =>
        normalizar(getByPath(row, df)).includes(q),
      );
      const extras = [
        normalizar(row?.accion),
        normalizar(row?.accionRaw),
        normalizar(row?.usuario),
        normalizar(row?.modulo),
        normalizar(row?.descripcion),
        normalizar(row?.fecha),
      ];
      const hitExtras = extras.some((s) => s.includes(q));
      return hitEnColumnas || hitExtras;
    });
    grid?.option('dataSource', dataFiltrada);
  }

  onPageIndexChanged(e: any): void {
    const pageIndex = e.component.pageIndex();
    this.paginaActual = pageIndex + 1;
    e.component.refresh();
  }
}
