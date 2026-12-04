import { BitacoraPaginatedItem } from 'src/app/services/moduleService/bitacora.service';

export interface BitacoraGridRow {
  id: number;
  fecha: string;
  /** Partes de la fecha para la tarjeta de calendario. */
  dia: string;
  mes: string;
  hora: string;
  hace: string;
  usuario: string;
  /** Correo (UserName) del usuario, se muestra debajo del nombre. */
  correo: string;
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
        etiqueta: 'Crear',
        accionClass: 'bitacora-accion--post',
        accionRaw,
      };
    case 'GET':
    case 'READ':
      return {
        etiqueta: 'Consultar',
        accionClass: 'bitacora-accion--get',
        accionRaw,
      };
    case 'UPDATE':
    case 'PUT':
      return {
        etiqueta: 'Actualizar',
        accionClass: 'bitacora-accion--put',
        accionRaw,
      };
    case 'PATCH':
      return {
        etiqueta: 'Modificar',
        accionClass: 'bitacora-accion--patch',
        accionRaw,
      };
    case 'DELETE':
      return {
        etiqueta: 'Eliminar',
        accionClass: 'bitacora-accion--delete',
        accionRaw,
      };
    case 'EVALUATE':
      return {
        etiqueta: 'Evaluar',
        accionClass: 'bitacora-accion--evaluate',
        accionRaw,
      };
    default:
      return {
        etiqueta: accionRaw ? accionRaw.charAt(0) + accionRaw.slice(1).toLowerCase() : '—',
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
  const moduloTxt =
    String(item?.modulo ?? '').trim() ||
    String(item?.nombreModulo ?? '').trim();
  // Cada palabra con mayúscula inicial (llega "usuarios" o "USUARIOS")
  const modulo = moduloTxt
    ? moduloTxt.toLowerCase().replace(/(^|\s)(\S)/g, (_m, a, c) => a + c.toUpperCase())
    : '—';

  return {
    id: Number(item?.id) || 0,
    fecha: formatearFechaBitacora(item?.fechaCreacion),
    ...partesFecha(item?.fechaCreacion),
    usuario: concatenarNombreUsuario(item),
    correo: String(item?.UserNameUsuario ?? '').trim(),
    modulo,
    accion: accion.etiqueta,
    accionRaw: accion.accionRaw,
    accionClass: accion.accionClass,
    descripcion: String(item?.descripcion ?? '').trim() || '—',
  };
}

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

/** Día, mes, hora y tiempo relativo ("Hace 3 Horas") de una fecha ISO. */
function partesFecha(iso: unknown): { dia: string; mes: string; hora: string; hace: string } {
  const d = new Date(String(iso ?? ''));
  if (Number.isNaN(d.getTime())) return { dia: '—', mes: '', hora: '', hace: '' };
  const p = (n: number) => String(n).padStart(2, '0');
  const seg = Math.round((Date.now() - d.getTime()) / 1000);
  const u = (n: number, s: string, pl: string) => `Hace ${n} ${n === 1 ? s : pl}`;
  const hace =
    seg < 60 ? 'Hace Un Momento'
    : seg < 3600 ? u(Math.floor(seg / 60), 'Minuto', 'Minutos')
    : seg < 86400 ? u(Math.floor(seg / 3600), 'Hora', 'Horas')
    : seg < 2592000 ? u(Math.floor(seg / 86400), 'Día', 'Días')
    : seg < 31536000 ? u(Math.floor(seg / 2592000), 'Mes', 'Meses')
    : u(Math.floor(seg / 31536000), 'Año', 'Años');
  return {
    dia: p(d.getDate()),
    mes: `${MESES[d.getMonth()]} ${d.getFullYear()}`,
    hora: `${p(d.getHours())}:${p(d.getMinutes())}`,
    hace,
  };
}
