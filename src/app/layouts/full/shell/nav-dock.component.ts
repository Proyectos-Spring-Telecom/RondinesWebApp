import {
  Component,
  ElementRef,
  HostListener,
  ViewEncapsulation,
  computed,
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
  readonly hubLanzador = computed<NavHub | null>(() => {
    const id = this.nav.hubAbierto();
    return id ? this.nav.hubs.find((h) => h.id === id) ?? null : null;
  });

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

  pulsarHub(hub: NavHub): void {
    if (hub.ruta && hub.destinos.length <= 1) {
      this.nav.cerrarHub();
      this.router.navigateByUrl(hub.ruta);
      return;
    }
    this.nav.alternarHub(hub.id);
  }

  esActivo(hub: NavHub): boolean {
    return this.nav.hubActivo()?.id === hub.id;
  }

  esDestinoActivo(ruta: string): boolean {
    return this.nav.destinoActivo()?.ruta === ruta;
  }

  @HostListener('document:keydown.escape')
  esc(): void {
    this.nav.cerrarHub();
  }

  @HostListener('document:pointerdown', ['$event'])
  fuera(e: PointerEvent): void {
    if (!this.nav.hubAbierto()) return;
    if (!this.host.nativeElement.contains(e.target as Node)) {
      this.nav.cerrarHub();
    }
  }
}
