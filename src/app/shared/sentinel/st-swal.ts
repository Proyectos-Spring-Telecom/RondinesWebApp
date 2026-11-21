import Swal from 'sweetalert2';

/**
 * SweetAlert con los colores del tema activo (claro / oscuro).
 * Usar `stSwal.fire({...})` en lugar de `Swal.fire` en pantallas nuevas.
 */
export const stSwal = {
  fire(opts: any) {
    const oscuro = document.documentElement.classList.contains('dark-theme');
    return Swal.fire({
      background: oscuro ? '#1c252e' : '#ffffff',
      color: oscuro ? '#eef1f4' : '#1c252e',
      confirmButtonColor: '#681330',
      cancelButtonColor: oscuro ? '#2c3946' : '#94a3b8',
      ...opts,
    });
  },
};
