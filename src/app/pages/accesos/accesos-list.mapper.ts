export interface Acceso {
  id: number;
  nombre: string;
  identificacion: string;
  placa: string;
  hora: string;
  tipo: string;
  tipoRegistro: string;
  estatus?: number;
}

export interface AccesoGridRow {
  id: number;
  nombre: string;
  identificacion: string;
  placa: string;
  hora: string;
  tipo: string;
  tipoRegistro: string;
  estatus: number;
}

export function mapAccesoApiToGridRow(item: any): AccesoGridRow {
  return {
    id: Number(item?.id ?? item?.idAcceso ?? 0),
    nombre: String(item?.nombre ?? item?.nombreVisitante ?? '—'),
    identificacion: String(item?.identificacion ?? item?.documento ?? '—'),
    placa: String(item?.placa ?? item?.placaVehiculo ?? '—'),
    hora: String(item?.hora ?? item?.fechaHora ?? '—'),
    tipo: String(item?.tipo ?? item?.tipoPersona ?? 'Visitante'),
    tipoRegistro: String(item?.tipoRegistro ?? item?.movimiento ?? 'Entrada'),
    estatus: Number(item?.estatus ?? 1),
  };
}
