import {
  Component,
  ElementRef,
  HostListener,
  ViewEncapsulation,
  computed,
  effect,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { TablerIconsModule } from 'angular-tabler-icons';
import { NavHub } from './nav-hubs';
import { ShellNavService } from './shell-nav.service';
import { AuthenticationService } from 'src/app/services/auth.service';
import { stSwal } from 'src/app/shared/sentinel/st-swal';

/**
 * Dock flotante inferior. Cada botón es un "hub"; al pulsarlo se abre un
 * lanzador con tarjetas hacia sus pantallas. En móvil se comporta como
 * barra de pestañas con hoja inferior.
 */
@Component({
  selector: 'app-nav-dock',
  standalone: true,
  imports: [CommonModule, RouterModule, TablerIconsModule],
  templateUrl: './nav-dock.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class NavDockComponent {
  /** Hub que se pinta; se conserva unos ms al cerrar para animar la salida. */
  readonly hubLanzador = signal<NavHub | null>(null);
  readonly cerrandoHub = signal(false);
  private salidaT?: ReturnType<typeof setTimeout>;

  private readonly sincronizarHub = effect(() => {
    const id = this.nav.hubAbierto();
    clearTimeout(this.salidaT);
    if (id) {
      this.cerrandoHub.set(false);
      this.hubLanzador.set(this.nav.hubs.find((h) => h.id === id) ?? null);
    } else if (this.hubLanzador()) {
      this.cerrandoHub.set(true);
      this.salidaT = setTimeout(() => {
        this.hubLanzador.set(null);
        this.cerrandoHub.set(false);
      }, 220);
    }
  }, { allowSignalWrites: true });

  /** Menú minimizado: se oculta abajo y aparece al pasar el cursor. */
  readonly minimizado = signal<boolean>(this.leerMin());
  /** Menú asomado temporalmente mientras está minimizado. */
  readonly asomado = signal(false);

  private marcarBody(v: boolean): void {
    try { document.body.classList.toggle('st-dock-min', v); } catch {}
  }

  private leerMin(): boolean {
    let v = false;
    try { v = localStorage.getItem('st-dock-min') === '1'; } catch {}
    this.marcarBody(v);
    return v;
  }

  alternarMinimizado(): void {
    const v = !this.minimizado();
    this.minimizado.set(v);
    this.marcarBody(v);
    this.asomado.set(false);
    this.nav.cerrarHub();
    try { localStorage.setItem('st-dock-min', v ? '1' : '0'); } catch {}
  }

  private ocultarT?: ReturnType<typeof setTimeout>;

  asomar(v: boolean): void {
    if (!this.minimizado()) return;
    clearTimeout(this.ocultarT);
    if (v) { this.asomado.set(true); return; }
    if (this.nav.hubAbierto()) return;
    // margen de tiempo para que no se oculte con un movimiento pequeño
    this.ocultarT = setTimeout(() => {
      if (!this.nav.hubAbierto()) this.asomado.set(false);
    }, 900);
  }

  constructor(
    public nav: ShellNavService,
    private router: Router,
    private host: ElementRef<HTMLElement>,
    private auth: AuthenticationService,
  ) {}

  cerrarSesion(): void {
    this.nav.cerrarHub();
    stSwal
      .fire({
        icon: 'question',
        title: '¿Cerrar Sesión?',
        text: 'Tendrás que volver a iniciar sesión para entrar.',
        showCancelButton: true,
        confirmButtonText: 'Cerrar Sesión',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#dc2626',
      })
      .then((r: any) => {
        if (r.isConfirmed) this.auth.logout().subscribe();
      });
  }

  /** true cuando el usuario hizo clic: el lanzador ya no se cierra al salir el cursor. */
  private hubFijo = false;
  private hubT?: ReturnType<typeof setTimeout>;

  pulsarHub(hub: NavHub): void {
    clearTimeout(this.hubT);
    if (hub.ruta && hub.destinos.length <= 1) {
      this.hubFijo = false;
      this.nav.cerrarHub();
      this.router.navigateByUrl(hub.ruta);
      return;
    }
    // Si ya estaba abierto por hover, el clic lo fija en lugar de cerrarlo
    if (this.nav.hubAbierto() === hub.id && !this.hubFijo) {
      this.hubFijo = true;
      return;
    }
    this.nav.alternarHub(hub.id);
    this.hubFijo = !!this.nav.hubAbierto();
  }

  /** Al pasar el cursor sobre un módulo se muestra su lanzador. */
  hoverHub(hub: NavHub): void {
    clearTimeout(this.hubT);
    if (hub.ruta && hub.destinos.length <= 1) {
      if (!this.hubFijo) this.nav.cerrarHub();
      return;
    }
    if (this.hubFijo && this.nav.hubAbierto()) return;
    this.hubT = setTimeout(() => {
      this.hubFijo = false;
      this.nav.hubAbierto.set(hub.id);
    }, 120);
  }

  mantenerHub(): void {
    clearTimeout(this.hubT);
  }

  fijarHub(): void {
    this.hubFijo = true;
  }

  /** Al salir el cursor, el lanzador abierto por hover se cierra con un margen. */
  soltarHub(): void {
    clearTimeout(this.hubT);
    if (this.hubFijo) return;
    this.hubT = setTimeout(() => {
      if (!this.hubFijo) this.nav.cerrarHub();
    }, 350);
  }

  esActivo(hub: NavHub): boolean {
    return this.nav.hubActivo()?.id === hub.id;
  }

  esDestinoActivo(ruta: string): boolean {
    return this.nav.destinoActivo()?.ruta === ruta;
  }

  @HostListener('document:keydown.escape')
  esc(): void {
    this.hubFijo = false;
    this.nav.cerrarHub();
  }

  @HostListener('document:pointerdown', ['$event'])
  fuera(e: PointerEvent): void {
    if (this.host.nativeElement.contains(e.target as Node)) return;
    if (this.nav.hubAbierto()) this.nav.cerrarHub();
    this.hubFijo = false;
    this.asomado.set(false);
  }
}
