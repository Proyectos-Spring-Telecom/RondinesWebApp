export interface SupervisionItem {
  id: number;
  tipo: string;
  descripcion: string;
  guardia: string;
  idGuardia?: number;
  zona: string;
  turno: string;
  estado: string;
  prioridad?: string;
}

export interface SupervisionGridRow {
  id: number;
  tipo: string;
  descripcion: string;
  guardia: string;
  idGuardia: number | null;
  zona: string;
  turno: string;
  estado: string;
  prioridad: string;
}

export function mapSupervisionApiToGridRow(item: any): SupervisionGridRow {
  return {
    id: Number(item?.id ?? 0),
    tipo: String(item?.tipo ?? item?.tipoOperacion ?? 'Rondín'),
    descripcion: String(item?.descripcion ?? item?.ruta ?? item?.detalle ?? '—'),
    guardia: String(item?.guardia ?? item?.nombreGuardia ?? '—'),
    idGuardia: item?.idGuardia != null ? Number(item.idGuardia) : null,
    zona: String(item?.zona ?? item?.nombreZona ?? '—'),
    turno: String(item?.turno ?? '—'),
    estado: String(item?.estado ?? 'Pendiente'),
    prioridad: String(item?.prioridad ?? 'Normal'),
  };
}
