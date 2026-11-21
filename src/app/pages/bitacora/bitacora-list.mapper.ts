import { BitacoraPaginatedItem } from 'src/app/services/moduleService/bitacora.service';

export interface BitacoraGridRow {
  id: number;
  fecha: string;
  usuario: string;
  modulo: string;
  accion: string;
  accionRaw: string;
  accionClass: string;
  descripcion: string;
}

export function concatenarNombreUsuario(item: BitacoraPaginatedItem): string {
  const partes = [
    String(item?.nombreUsuario ?? '').trim(),
    String(item?.apellidoPaternoUsuario ?? '').trim(),
    String(item?.apellidoMaternoUsuario ?? '').trim(),
  ].filter(Boolean);
  if (partes.length) {
    return partes.join(' ');
  }
  const userName = String(item?.UserNameUsuario ?? '').trim();
  return userName || '—';
}

export function resolverAccionBitacora(raw: unknown): {
  etiqueta: string;
  accionClass: string;
  accionRaw: string;
} {
  const accionRaw = String(raw ?? '')
    .trim()
    .toUpperCase();

  switch (accionRaw) {
    case 'CREATE':
    case 'POST':
      return {
        etiqueta: 'CREAR',
        accionClass: 'bitacora-accion--post',
        accionRaw,
      };
    case 'GET':
    case 'READ':
      return {
        etiqueta: 'CONSULTAR',
        accionClass: 'bitacora-accion--get',
        accionRaw,
      };
    case 'UPDATE':
    case 'PUT':
      return {
        etiqueta: 'ACTUALIZAR',
        accionClass: 'bitacora-accion--put',
        accionRaw,
      };
    case 'PATCH':
      return {
        etiqueta: 'PARCHE',
        accionClass: 'bitacora-accion--patch',
        accionRaw,
      };
    case 'DELETE':
      return {
        etiqueta: 'ELIMINAR',
        accionClass: 'bitacora-accion--delete',
        accionRaw,
      };
    case 'EVALUATE':
      return {
        etiqueta: 'EVALUAR',
        accionClass: 'bitacora-accion--evaluate',
        accionRaw,
      };
    default:
      return {
        etiqueta: accionRaw || '—',
        accionClass: 'bitacora-accion--default',
        accionRaw,
      };
  }
}

function formatearFechaBitacora(iso: unknown): string {
  const s = String(iso ?? '').trim();
  if (!s) return '—';
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${mi}`;
}

export function mapBitacoraPaginatedItemToRow(
  item: BitacoraPaginatedItem,
): BitacoraGridRow {
  const accion = resolverAccionBitacora(item?.accion);
  const modulo =
    String(item?.modulo ?? '').trim() ||
    String(item?.nombreModulo ?? '').trim() ||
    '—';

  return {
    id: Number(item?.id) || 0,
    fecha: formatearFechaBitacora(item?.fechaCreacion),
    usuario: concatenarNombreUsuario(item),
    modulo,
    accion: accion.etiqueta,
    accionRaw: accion.accionRaw,
    accionClass: accion.accionClass,
    descripcion: String(item?.descripcion ?? '').trim() || '—',
  };
}
