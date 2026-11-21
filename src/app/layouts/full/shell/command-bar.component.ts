import {
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  OnDestroy,
  OnInit,
  Output,
  ViewEncapsulation,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TablerIconsModule } from 'angular-tabler-icons';
import { AuthenticationService } from 'src/app/services/auth.service';
import { AppThemeMode, ThemeService } from 'src/app/services/theme.service';
import { ShellNavService } from './shell-nav.service';

/**
 * Barra superior: marca, contexto de la página, reloj en vivo, tema y la
 * tarjeta "Mi cuenta". La búsqueda (Ctrl+K) vive en el dock.
 */
@Component({
  selector: 'app-command-bar',
  standalone: true,
  imports: [CommonModule, RouterModule, TablerIconsModule],
  templateUrl: './command-bar.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class CommandBarComponent implements OnInit, OnDestroy {
  @Output() themeChange = new EventEmitter<AppThemeMode>();

  ahora = new Date();
  nombre = '';
  nombreCompleto = '';
  rol = '';
  correo = '';
  iniciales = '';
  perfilAbierto = false;
  /** Hora de inicio de la sesión en esta pestaña. */
  conectadoDesde = new Date(Number(sessionStorage.getItem('stSesionDesde')) || Date.now());
  private reloj?: ReturnType<typeof setInterval>;

  constructor(
    public nav: ShellNavService,
    private auth: AuthenticationService,
    private theme: ThemeService,
    private host: ElementRef<HTMLElement>,
  ) {
    if (!sessionStorage.getItem('stSesionDesde')) {
      sessionStorage.setItem('stSesionDesde', String(this.conectadoDesde.getTime()));
    }
  }

  ngOnInit(): void {
    const u: any = this.auth.getUser();
    this.nombre = u?.nombre ?? 'Usuario';
    this.nombreCompleto = [u?.nombre, u?.apellidoPaterno, u?.apellidoMaterno]
      .filter(Boolean)
      .join(' ');
    this.rol = u?.rolNombre ?? u?.rol ?? '';
    this.correo = u?.userName ?? '';
    this.iniciales =
      ((u?.nombre?.[0] ?? '') + (u?.apellidoPaterno?.[0] ?? '')).toUpperCase() || 'U';
    this.reloj = setInterval(() => (this.ahora = new Date()), 1000);
  }

  ngOnDestroy(): void {
    if (this.reloj) clearInterval(this.reloj);
  }

  get esOscuro(): boolean {
    return this.theme.getTheme() === 'dark';
  }

  alternarTema(): void {
    const t = this.theme.toggle();
    this.themeChange.emit(t);
  }

  get saludo(): string {
    const h = this.ahora.getHours();
    if (h < 12) return 'Buenos días';
    if (h < 19) return 'Buenas tardes';
    return 'Buenas noches';
  }

  cerrarSesion(): void {
    this.perfilAbierto = false;
    sessionStorage.removeItem('stSesionDesde');
    this.auth.logout().subscribe();
  }

  @HostListener('document:click', ['$event'])
  clicFuera(e: MouseEvent): void {
    if (!this.perfilAbierto) return;
    const me = this.host.nativeElement.querySelector('.st-me');
    if (me && !me.contains(e.target as Node)) this.perfilAbierto = false;
  }

  @HostListener('document:keydown', ['$event'])
  atajos(e: KeyboardEvent): void {
    if (e.key === 'Escape' && this.perfilAbierto) {
      this.perfilAbierto = false;
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      this.nav.paletaAbierta() ? this.nav.cerrarPaleta() : this.nav.abrirPaleta();
    }
  }
}
