import Swal from 'sweetalert2';

export interface CampoFaltante {
  /** Nombre del campo, en Title Case ("Fecha Y Hora De Inicio"). */
  etiqueta: string;
  /** Sección del formulario donde está ("Horario"). */
  seccion?: string;
  /** Icono de Material Icons ("schedule"). */
  icono?: string;
  /** Selector CSS del campo en pantalla ("#rondinRuta"), para ir a él al presionarlo. */
  selector?: string;
}

export interface OpcionesFaltantes {
  /** Título de la alerta. */
  titulo?: string;
  /** Texto bajo el título, en redacción normal. */
  mensaje?: string;
}

const esc = (s: string) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Contenedores que se resaltan alrededor del input, en orden de preferencia. */
const CONTENEDORES = [
  '.rf-box',
  '.rf-states',
  '.perm-ig',
  '.stc-input',
  '.input-group',
  '.form-floating',
  '.rf-field',
  '.dx-texteditor',
];

/**
 * Lleva la vista al campo, le da el foco y lo resalta unos segundos.
 * Si no hay selector, usa el primer campo marcado como inválido.
 */
export function irACampo(selector?: string): void {
  const el =
    (selector ? document.querySelector<HTMLElement>(selector) : null) ??
    document.querySelector<HTMLElement>('.is-invalid') ??
    document.querySelector<HTMLElement>(
      '.ng-invalid.ng-touched:not(form):not([formGroupName]):not([formArrayName]):not([formgroupname]):not([formarrayname])',
    );
  if (!el) return;

  const caja = CONTENEDORES.map((c) => el.closest<HTMLElement>(c)).find(Boolean) ?? el;
  caja.scrollIntoView({ behavior: 'smooth', block: 'center' });

  const input = (el.matches('input, textarea') ? el : el.querySelector('input, textarea, button')) as HTMLElement | null;
  setTimeout(() => input?.focus({ preventScroll: true }), 380);

  caja.classList.remove('st-resaltar');
  // reiniciar la animación si se presiona el mismo campo dos veces
  void caja.offsetWidth;
  caja.classList.add('st-resaltar');
  setTimeout(() => caja.classList.remove('st-resaltar'), 2600);
}

/**
 * Alerta de "campos faltantes" con el diseño del sistema.
 * Cada campo de la lista es clicable: cierra el aviso, lleva al campo,
 * le pone el cursor y lo resalta. "Revisar Campos" va al primero.
 */
export function alertaCamposFaltantes(campos: (CampoFaltante | string)[], opts: OpcionesFaltantes = {}) {
  const lista: CampoFaltante[] = campos.map((c) => (typeof c === 'string' ? { etiqueta: c } : c));
  const n = lista.length;
  let elegido: string | undefined;

  const items = lista
    .map(
      (c, i) => `
        <li>
          <button type="button" class="stf__item" data-i="${i}" style="--i:${i}" title="Ir A ${esc(c.etiqueta)}">
            <span class="stf__num">${i + 1}</span>
            <span class="stf__ic material-icons" aria-hidden="true">${esc(c.icono || 'edit_note')}</span>
            <span class="stf__txt">
              <strong>${esc(c.etiqueta)}</strong>
              ${c.seccion ? `<small>${esc(c.seccion)}</small>` : ''}
            </span>
            <span class="stf__tag">Requerido</span>
            <span class="stf__go material-icons" aria-hidden="true">arrow_forward</span>
          </button>
        </li>`,
    )
    .join('');

  return Swal.fire({
    title: opts.titulo ?? 'Faltan Campos Obligatorios',
    html: `
      <div class="stf">
        <p class="stf__lead">${esc(opts.mensaje ?? 'Para guardar, completa los siguientes datos. Presiona uno para ir directo a él.')}</p>
        <div class="stf__count">
          <span class="stf__count-n">${n}</span>
          <span>${n === 1 ? 'Campo Por Completar' : 'Campos Por Completar'}</span>
        </div>
        <ol class="stf__list">${items}</ol>
      </div>`,
    iconHtml: '<span class="material-icons">assignment_late</span>',
    showCloseButton: true,
    confirmButtonText: '<span class="material-icons">edit</span>Revisar Campos',
    buttonsStyling: false,
    focusConfirm: true,
    customClass: {
      container: 'stf-container',
      popup: 'stf-popup',
      icon: 'stf-icon',
      title: 'stf-title',
      htmlContainer: 'stf-html',
      confirmButton: 'stf-confirm',
      closeButton: 'stf-close',
      actions: 'stf-actions',
    },
    showClass: { popup: 'stf-in' },
    hideClass: { popup: 'stf-out' },
    didOpen: (popup) => {
      popup.querySelectorAll<HTMLButtonElement>('.stf__item').forEach((b) =>
        b.addEventListener('click', () => {
          elegido = lista[Number(b.dataset['i'])]?.selector ?? '';
          Swal.close();
        }),
      );
    },
  }).then((r) => {
    // Un campo presionado → ese campo; "Revisar Campos" → el primero de la lista
    const destino = elegido !== undefined ? elegido : r.isConfirmed ? lista[0]?.selector : undefined;
    if (elegido !== undefined || r.isConfirmed) setTimeout(() => irACampo(destino || undefined), 60);
    return r;
  });
}
