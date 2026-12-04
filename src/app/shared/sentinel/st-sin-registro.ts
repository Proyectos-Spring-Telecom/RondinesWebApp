/**
 * Celdas vacías en grids DevExtreme: muestra "Sin registro" en gris y chico.
 * Uso: (onCellPrepared)="marcarSinRegistro($event)" en el dx-data-grid.
 * Solo aplica a celdas de datos sin plantilla propia (cellTemplate).
 */
export function marcarSinRegistro(e: any): void {
  if (e?.rowType !== 'data' || !e.column?.dataField || e.column.cellTemplate) return;
  const v = e.value;
  const vacio =
    v === null ||
    v === undefined ||
    (typeof v === 'string' && ['', 'null', 'undefined', '—', '-'].includes(v.trim()));
  if (!vacio) return;
  e.cellElement.innerHTML = '<span class="st-sin-registro">Sin registro</span>';
}
