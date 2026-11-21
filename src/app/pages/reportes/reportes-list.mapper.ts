export interface Reporte {
  id: number;
  nombre: string;
  tipo: string;
  guardia: string;
  zona: string;
  fecha: string;
  generadoPor?: string;
}

export interface ReporteGridRow {
  id: number;
  nombre: string;
  tipo: string;
  guardia: string;
  zona: string;
  fecha: string;
  generadoPor: string;
}

export function mapReporteApiToGridRow(item: any): ReporteGridRow {
  return {
    id: Number(item?.id ?? item?.idReporte ?? 0),
    nombre: String(item?.nombre ?? item?.titulo ?? '—'),
    tipo: String(item?.tipo ?? item?.tipoReporte ?? '—'),
    guardia: String(item?.guardia ?? item?.nombreGuardia ?? '—'),
    zona: String(item?.zona ?? item?.nombreZona ?? '—'),
    fecha: String(item?.fecha ?? item?.fechaGeneracion ?? '—'),
    generadoPor: String(item?.generadoPor ?? item?.usuario ?? '—'),
  };
}
