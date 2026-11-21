import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { routeAnimation } from 'src/app/pipe/module-open.animation';
import { AuthenticationService } from 'src/app/services/auth.service';
import { UsuariosService } from 'src/app/services/moduleService/usuario.service';
import { ToastrService } from 'ngx-toastr';

type UserFromGetUser = {
  id?: string | number;
  nombre?: string;
  apellidoPaterno?: string;
  apellidoMaterno?: string;
  telefono?: string;
  ultimoLogin?: string;
  fechaCreacion?: string;
  fotoPerfil?: string | null;
  userName?: string;
  rolNombre?: string;
  nombreCliente?: string;
  apellidoPaternoCliente?: string;
  apellidoMaternoCliente?: string;
  telefonoCliente?: any;
  emailCliente?: any;
  activo?: boolean;
};

@Component({
  selector: 'app-perfil-usuario',
  templateUrl: './perfil-usuario.component.html',
  styleUrls: ['./perfil-usuario.component.scss', './perfil-usuario.sentinel.scss'],
  standalone: false,
  animations: [routeAnimation],
})
export class PerfilUsuarioComponent {
  readonly DEFAULT_AVATAR = 'https://analitica-video.s3.us-east-1.amazonaws.com/Usuarios/user.png';
  readonly SIN_REGISTRO = 'Sin registro';

  user: UserFromGetUser | null = null;

  public showNombre: any;
  public showApellidoPaterno: any;
  public showApellidoMaterno: any;
  public showImage: string;
  public showRol: any;

  constructor(
    private users: AuthenticationService,
    private router: Router,
    private usuariosService: UsuariosService,
    private toastr: ToastrService
  ) {
    const user = this.users.getUser() as UserFromGetUser | null;

    this.user = user;

    this.showNombre = user?.nombre ?? '';
    this.showApellidoPaterno = user?.apellidoPaterno ?? '';
    this.showApellidoMaterno = user?.apellidoMaterno ?? '';
    const u: any = user;
    this.showRol =
      u?.rolNombre ?? u?.nombreRol ?? u?.rol?.nombre ?? (typeof u?.rol === 'string' ? u.rol : '');

    this.showImage = this.hasValidFoto(user?.fotoPerfil)
      ? (user!.fotoPerfil as string)
      : this.DEFAULT_AVATAR;
  }

  private hasValidFoto(v: any): boolean {
    if (v == null || v === 'null') return false;
    const s = String(v).trim();
    return s.length > 0;
  }

  valueOrSinRegistro(v: any): string {
    if (v == null || v === 'null' || v === undefined) return this.SIN_REGISTRO;
    const s = String(v).trim();
    return s.length > 0 ? s : this.SIN_REGISTRO;
  }

  get showNombreCompleto(): string {
    const parts = [this.showNombre, this.showApellidoPaterno, this.showApellidoMaterno]
      .map((x) => (x != null && x !== 'null' ? String(x).trim() : ''))
      .filter((x) => x.length > 0);
    return parts.length > 0 ? parts.join(' ') : this.SIN_REGISTRO;
  }

  get nombreClienteDisplay(): string {
    const u = this.user;
    if (!u) return this.SIN_REGISTRO;
    const parts = [
      u.nombreCliente,
      u.apellidoPaternoCliente,
      u.apellidoMaternoCliente,
    ]
      .map((x) => (x != null && x !== 'null' ? String(x).trim() : ''))
      .filter((x) => x.length > 0);
    return parts.length > 0 ? parts.join(' ') : this.SIN_REGISTRO;
  }

  /** Datos que se revisan para medir qué tan completo está el perfil. */
  get datosPerfil(): { texto: string; ok: boolean }[] {
    const u = this.user;
    const lleno = (v: any) => v != null && v !== 'null' && String(v).trim() !== '';
    return [
      { texto: 'Nombre', ok: lleno(this.showNombre) },
      { texto: 'Apellido Paterno', ok: lleno(this.showApellidoPaterno) },
      { texto: 'Apellido Materno', ok: lleno(this.showApellidoMaterno) },
      { texto: 'Teléfono', ok: lleno(u?.telefono) },
      { texto: 'Correo', ok: lleno(u?.userName) },
      { texto: 'Rol', ok: lleno(this.showRol) },
      { texto: 'Foto', ok: this.hasValidFoto(u?.fotoPerfil) },
      { texto: 'Cliente', ok: lleno(u?.nombreCliente) },
    ];
  }

  get datosCapturados(): number {
    return this.datosPerfil.filter((d) => d.ok).length;
  }

  /** Lo que falta, en texto: "foto y apellido materno". */
  get datosFaltantes(): string {
    // En la oración van en minúscula: 'Te falta: foto y apellido materno.'
    const f = this.datosPerfil.filter((d) => !d.ok).map((d) => d.texto.toLowerCase());
    return f.length <= 1 ? f.join('') : f.slice(0, -1).join(', ') + ' y ' + f[f.length - 1];
  }

  /** Porcentaje de datos del perfil capturados. */
  get perfilCompleto(): number {
    if (!this.user) return 0;
    return Math.round((this.datosCapturados / this.datosPerfil.length) * 100);
  }



  // ------------------------------------------------------------------
  //  Datos derivados para el diseño Sentinel del perfil
  // ------------------------------------------------------------------

  /** Iniciales del usuario. */
  get iniciales(): string {
    const a = String(this.showNombre ?? '').trim()[0] ?? '';
    const b = String(this.showApellidoPaterno ?? '').trim()[0] ?? '';
    return (a + b).toUpperCase() || 'U';
  }

  /** Días desde el alta de la cuenta. */
  get diasEnSentinel(): number | null {
    const f = this.user?.fechaCreacion;
    if (!f || f === 'null') return null;
    const d = new Date(f).getTime();
    if (isNaN(d)) return null;
    return Math.max(0, Math.floor((Date.now() - d) / 86400000));
  }

  /** 'hace 3 h', 'hace 2 días'… */
  get ultimoAccesoRelativo(): string {
    const f = this.user?.ultimoLogin;
    if (!f || f === 'null') return 'Sin registro';
    const t = new Date(f).getTime();
    if (isNaN(t)) return 'Sin registro';
    const seg = Math.round((t - Date.now()) / 1000);
    const rtf = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });
    const abs = Math.abs(seg);
    if (abs < 60) return rtf.format(seg, 'second');
    if (abs < 3600) return rtf.format(Math.round(seg / 60), 'minute');
    if (abs < 86400) return rtf.format(Math.round(seg / 3600), 'hour');
    if (abs < 2592000) return rtf.format(Math.round(seg / 86400), 'day');
    return rtf.format(Math.round(seg / 2592000), 'month');
  }

  /** Nivel del perfil según datos completos. */
  get nivelPerfil(): { texto: string; tono: 'ok' | 'warn' | 'danger' } {
    const p = this.perfilCompleto;
    if (p >= 85) return { texto: 'Completo', tono: 'ok' };
    if (p >= 50) return { texto: 'Intermedio', tono: 'warn' };
    return { texto: 'Básico', tono: 'danger' };
  }

  /** Lista de verificación de la cuenta. */
  get checklist(): { texto: string; ok: boolean }[] {
    const u = this.user;
    const lleno = (v: any) => v != null && v !== 'null' && String(v).trim() !== '';
    return [
      { texto: 'Nombre Completo', ok: lleno(this.showNombre) && lleno(this.showApellidoPaterno) },
      { texto: 'Correo De Acceso', ok: lleno(u?.userName) },
      { texto: 'Teléfono De Contacto', ok: lleno(u?.telefono) },
      { texto: 'Foto De Perfil', ok: this.hasValidFoto(u?.fotoPerfil) },
      { texto: 'Cliente Asignado', ok: lleno(u?.nombreCliente) },
    ];
  }

  /** Información del dispositivo de la sesión actual. */
  readonly sesion = (() => {
    const ua = navigator.userAgent;
    const navegador = ua.includes('Edg/')
      ? 'Microsoft Edge'
      : ua.includes('OPR/')
        ? 'Opera'
        : ua.includes('Chrome/')
          ? 'Google Chrome'
          : ua.includes('Firefox/')
            ? 'Mozilla Firefox'
            : ua.includes('Safari/')
              ? 'Safari'
              : 'Navegador';
    const sistema = /Windows/.test(ua)
      ? 'Windows'
      : /Android/.test(ua)
        ? 'Android'
        : /iPhone|iPad/.test(ua)
          ? 'iOS'
          : /Mac OS X/.test(ua)
            ? 'macOS'
            : /Linux/.test(ua)
              ? 'Linux'
              : 'Desconocido';
    const movil = /Android|iPhone|iPad|Mobile/.test(ua);
    let zona = '';
    try { zona = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { zona = ''; }
    return { navegador, sistema, movil, zona: zona || '—' };
  })();

  /** Copia un dato al portapapeles. */
  copiar(valor: any, etiqueta: string): void {
    const v = this.valueOrSinRegistro(valor);
    if (v === this.SIN_REGISTRO) return;
    navigator.clipboard?.writeText(v).then(
      () => this.toastr.success(etiqueta + ' copiado', '', { timeOut: 1400 }),
      () => this.toastr.error('No se pudo copiar'),
    );
  }

  /** Pestaña activa del perfil. */
  tab: 'info' | 'seguridad' | 'sesion' = 'info';

  /** Fecha corta para 'Miembro desde'. */
  fechaCorta(value?: string): string {
    if (!value || value === 'null') return this.SIN_REGISTRO;
    const d = new Date(value);
    if (isNaN(d.getTime())) return this.SIN_REGISTRO;
    return new Intl.DateTimeFormat('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }).format(d);
  }

  onAvatarError(): void {
    if (this.showImage !== this.DEFAULT_AVATAR) {
      this.showImage = this.DEFAULT_AVATAR;
    }
  }

  onCerrarSesion() {
    this.users.logout().subscribe();
  }

  formatUltimoLogin(value?: string): string {
    if (!value || String(value).trim() === '' || value === 'null') return this.SIN_REGISTRO;
    try {
      return new Intl.DateTimeFormat('es-MX', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(new Date(value));
    } catch {
      return this.SIN_REGISTRO;
    }
  }

  passwordActual = '';
  passwordNueva = '';
  passwordConfirmar = '';
  showPasswordModal = false;
  loadingPassword = false;

  hidePasswordActual = true;
  hidePasswordNueva = true;
  hidePasswordConfirmar = true;

  isPasswordStrong = false;
  missingRules: string[] = [];

  confirmTouched = false;
  confirmFocused = false;
  isConfirmMatch = false;

  get showConfirmHint(): boolean {
    return this.confirmTouched && !this.confirmFocused && (this.passwordConfirmar?.length ?? 0) > 0;
  }

  onCambiarPassword() {
    this.showPasswordModal = true;
  }

  confirmChangePassword() {
    const actual = (this.passwordActual ?? '').trim();
    const nueva = (this.passwordNueva ?? '').trim();
    const confirmar = (this.passwordConfirmar ?? '').trim();

    if (!actual) {
      this.toastr.warning('Ingresa tu contraseña actual.', 'Requerido');
      return;
    }
    if (!this.isPasswordStrong) {
      this.toastr.warning('La nueva contraseña debe cumplir todos los requisitos.', 'Requerido');
      return;
    }
    if (confirmar !== nueva) {
      this.toastr.warning('Las contraseñas no coinciden.', 'Requerido');
      return;
    }

    const id = this.user?.id;
    if (id == null || id === '') {
      this.toastr.error('No se pudo identificar al usuario.', '¡Ops!');
      return;
    }

    this.loadingPassword = true;
    this.usuariosService
      .actualizarContrasena(Number(id), {
        passwordActual: actual,
        passwordNueva: nueva,
        passwordNuevaConfirmacion: confirmar,
      })
      .subscribe({
        next: () => {
          this.loadingPassword = false;
          this.resetPasswordFormAndClose();
          this.toastr.success('Contraseña actualizada correctamente.', 'Listo');
        },
        error: (err) => {
          this.loadingPassword = false;
          const msg =
            err?.error?.message ??
            err?.error?.error ??
            err?.message ??
            'Error al actualizar la contraseña.';
          this.toastr.error(msg, '¡Ops!');
        },
      });
  }

  onCancelPasswordChange() {
    this.resetPasswordFormAndClose();
  }

  private resetPasswordFormAndClose(): void {
    this.showPasswordModal = false;
    setTimeout(() => {
      this.passwordActual = '';
      this.passwordNueva = '';
      this.passwordConfirmar = '';
      this.hidePasswordActual = true;
      this.hidePasswordNueva = true;
      this.hidePasswordConfirmar = true;
      this.isPasswordStrong = false;
      this.missingRules = [];
      this.confirmTouched = false;
      this.confirmFocused = false;
      this.isConfirmMatch = false;
    }, 220);
  }

  onNuevaPasswordInput() {
    const p = this.passwordNueva || '';
    const missing: string[] = [];

    const lenOk = p.length >= 7 && p.length <= 15;
    const upperOk = /[A-Z]/.test(p);
    const lowerOk = /[a-z]/.test(p);
    const numberOk = /\d/.test(p);
    const specialOk = /[^a-zA-Z0-9]/.test(p);

    if (!lenOk) missing.push('7-15 caracteres');
    if (!upperOk) missing.push('1 mayúscula');
    if (!lowerOk) missing.push('1 minúscula');
    if (!numberOk) missing.push('1 número');
    if (!specialOk) missing.push('1 caracter especial');

    this.missingRules = missing;
    this.isPasswordStrong = missing.length === 0;

    if (this.confirmTouched && !this.confirmFocused) {
      this.isConfirmMatch = (this.passwordConfirmar || '') === (this.passwordNueva || '');
    }
  }

  onConfirmFocus() {
    this.confirmFocused = true;
  }

  onConfirmBlur() {
    this.confirmFocused = false;
    this.confirmTouched = true;
    this.isConfirmMatch = (this.passwordConfirmar || '') === (this.passwordNueva || '');
  }

  closePasswordModal() {
    this.resetPasswordFormAndClose();
  }

}
