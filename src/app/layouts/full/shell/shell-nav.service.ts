import { Injectable, signal, computed } from '@angular/core';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthenticationService } from 'src/app/services/auth.service';
import { NAV_HUBS, NavDestino, NavHub } from './nav-hubs';

export interface DestinoBuscable extends NavDestino {
  hub: NavHub;
}

/** Estado compartido del shell: hubs visibles, ruta activa, lanzador y paleta. */
@Injectable({ providedIn: 'root' })
export class ShellNavService {
  readonly url = signal<string>('');
  readonly hubAbierto = signal<string | null>(null);
  readonly paletaAbierta = signal(false);

  private hubsCache: NavHub[] | null = null;

  constructor(private router: Router, private auth: AuthenticationService) {
    this.url.set(this.router.url);
    // Cierra el menú en cuanto empieza la navegación (no al terminar)
    this.router.events
      .pipe(filter((e) => e instanceof NavigationStart))
      .subscribe(() => this.hubAbierto.set(null));
    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe((e) => {
        this.url.set((e as NavigationEnd).urlAfterRedirects);
        this.hubAbierto.set(null);
        this.paletaAbierta.set(false);
      });
  }

  /** Hubs filtrados por los permisos del usuario. */
  get hubs(): NavHub[] {
    if (!this.hubsCache) {
      this.hubsCache = NAV_HUBS.map((h) => ({
        ...h,
        destinos: h.destinos.filter((d) => this.tienePermiso(d.permiso)),
      })).filter((h) => h.destinos.length > 0);
    }
    return this.hubsCache;
  }

  /** Recalcular tras cambio de sesión. */
  invalidar(): void {
    this.hubsCache = null;
  }

  readonly destinoActivo = computed<DestinoBuscable | null>(() => {
    const url = this.url().split('?')[0];
    let mejor: DestinoBuscable | null = null;
    for (const hub of this.hubs) {
      for (const d of hub.destinos) {
        if (url === d.ruta || url.startsWith(d.ruta + '/')) {
          if (!mejor || d.ruta.length > mejor.ruta.length) {
            mejor = { ...d, hub };
          }
        }
      }
    }
    return mejor;
  });

  readonly hubActivo = computed<NavHub | null>(() => this.destinoActivo()?.hub ?? null);

  todosLosDestinos(): DestinoBuscable[] {
    return this.hubs.flatMap((hub) => hub.destinos.map((d) => ({ ...d, hub })));
  }

  alternarHub(id: string): void {
    this.hubAbierto.set(this.hubAbierto() === id ? null : id);
  }

  cerrarHub(): void {
    this.hubAbierto.set(null);
  }

  abrirPaleta(): void {
    this.hubAbierto.set(null);
    this.paletaAbierta.set(true);
  }

  cerrarPaleta(): void {
    this.paletaAbierta.set(false);
  }

  private tienePermiso(req?: number | number[]): boolean {
    if (req === undefined) return true;
    const propios = this.auth.getPermissions().map((p) => String(p));
    const requeridos = Array.isArray(req) ? req : [req];
    return requeridos.some((r) => propios.includes(String(r)));
  }
}
