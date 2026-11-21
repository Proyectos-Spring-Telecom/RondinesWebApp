export interface Incidencia {
  id: number;
  tipo: string;
  descripcion: string;
  evidencia?: string;
  nivelRiesgo: string;
  estado: string;
  guardia: string;
  zona: string;
  fecha: string;
  estatus?: number;
}

export interface IncidenciaGridRow {
  id: number;
  tipo: string;
  descripcion: string;
  evidencia: string;
  nivelRiesgo: string;
  estado: string;
  guardia: string;
  zona: string;
  fecha: string;
  estatus: number;
}

export function mapIncidenciaApiToGridRow(item: any): IncidenciaGridRow {
  return {
    id: Number(item?.id ?? item?.idIncidencia ?? 0),
    tipo: String(item?.tipo ?? '—'),
    descripcion: String(item?.descripcion ?? '—'),
    evidencia: String(item?.evidencia ?? item?.urlEvidencia ?? '—'),
    nivelRiesgo: String(item?.nivelRiesgo ?? item?.riesgo ?? '—'),
    estado: String(item?.estado ?? item?.estatusTexto ?? '—'),
    guardia: String(item?.guardia ?? item?.nombreGuardia ?? '—'),
    zona: String(item?.zona ?? item?.nombreZona ?? '—'),
    fecha: String(item?.fecha ?? item?.fechaRegistro ?? '—'),
    estatus: Number(item?.estatus ?? 1),
  };
}
