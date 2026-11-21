export interface PuntoControl {
  id?: number;
  nombre: string;
  orden: number;
  latitud?: number | null;
  longitud?: number | null;
}

export interface Rondin {
  id: number;
  guardia: string;
  idGuardia?: number;
  ruta: string;
  estado: string;
  fechaInicio: string;
  fechaFin: string;
  zona: string;
  puntosControl?: PuntoControl[];
  estatus?: number;
}

export interface RondinGridRow {
  id: number;
  guardia: string;
  ruta: string;
  estado: string;
  fechaInicio: string;
  fechaFin: string;
  zona: string;
  estatus: number;
}

export function mapRondinApiToGridRow(item: any): RondinGridRow {
  return {
    id: Number(item?.id ?? item?.idRondin ?? 0),
    guardia: String(item?.guardia ?? item?.nombreGuardia ?? '—'),
    ruta: String(item?.ruta ?? item?.nombreRuta ?? '—'),
    estado: String(item?.estado ?? item?.estatusTexto ?? '—'),
    fechaInicio: String(item?.fechaInicio ?? item?.horaInicio ?? '—'),
    fechaFin: String(item?.fechaFin ?? item?.horaFin ?? '—'),
    zona: String(item?.zona ?? item?.nombreZona ?? '—'),
    estatus: Number(item?.estatus ?? 1),
  };
}
