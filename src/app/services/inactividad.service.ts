import { Injectable, NgZone, OnDestroy } from '@angular/core';
import Swal from 'sweetalert2';
import { AuthenticationService } from './auth.service';

/**
 * Cierre automático de sesión por inactividad (requisito del PDF:
 * "Control De Accesos Y Sesiones · Cierre automático por inactividad").
 * - Sin actividad durante MINUTOS_INACTIVO → aviso con cuenta regresiva.
 * - Si no responde en SEGUNDOS_AVISO → cierra la sesión.
 */
const MINUTOS_INACTIVO = 15;
const SEGUNDOS_AVISO = 60;
const EVENTOS = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'wheel'];

@Injectable({ providedIn: 'root' })
export class InactividadService implements OnDestroy {
  private timer?: ReturnType<typeof setTimeout>;
  private activo = false;
  private avisando = false;
  private readonly reiniciar = () => {
    if (!this.avisando) this.programar();
  };

  constructor(
    private zone: NgZone,
    private auth: AuthenticationService,
  ) {}

  iniciar(): void {
    if (this.activo) return;
    this.activo = true;
    this.zone.runOutsideAngular(() => {
      EVENTOS.forEach((e) => window.addEventListener(e, this.reiniciar, { passive: true }));
    });
    this.programar();
  }

  detener(): void {
    this.activo = false;
    if (this.timer) clearTimeout(this.timer);
    EVENTOS.forEach((e) => window.removeEventListener(e, this.reiniciar));
  }

  ngOnDestroy(): void {
    this.detener();
  }

  private programar(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => this.zone.run(() => this.avisar()), MINUTOS_INACTIVO * 60_000);
  }

  private avisar(): void {
    this.avisando = true;
    let restante = SEGUNDOS_AVISO;
    let intervalo: ReturnType<typeof setInterval>;

    Swal.fire({
      icon: 'warning',
      title: 'Sesión Por Expirar',
      html: `No detectamos actividad. Tu sesión se cerrará en <b class="st-inact">${restante}</b> segundos por seguridad.`,
      showCancelButton: true,
      confirmButtonText: 'Seguir Conectado',
      cancelButtonText: 'Cerrar Sesión',
      confirmButtonColor: '#059669',
      cancelButtonColor: '#dc2626',
      allowOutsideClick: false,
      didOpen: () => {
        intervalo = setInterval(() => {
          restante--;
          const b = Swal.getHtmlContainer()?.querySelector('.st-inact');
          if (b) b.textContent = String(restante);
          if (restante <= 0) {
            clearInterval(intervalo);
            Swal.close({ isConfirmed: false, isDenied: false, isDismissed: true, dismiss: Swal.DismissReason.timer } as any);
          }
        }, 1000);
      },
      willClose: () => clearInterval(intervalo),
    }).then((r) => {
      this.avisando = false;
      if (r.isConfirmed) {
        this.programar();
      } else {
        this.detener();
        this.auth.logout().subscribe();
      }
    });
  }
}
