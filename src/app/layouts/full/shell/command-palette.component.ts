import {
  Component,
  ElementRef,
  EventEmitter,
  Output,
  ViewChild,
  ViewEncapsulation,
  effect,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TablerIconsModule } from 'angular-tabler-icons';
import { AuthenticationService } from 'src/app/services/auth.service';
import { AppThemeMode, ThemeService } from 'src/app/services/theme.service';
import { ShellNavService } from './shell-nav.service';

interface Comando {
  titulo: string;
  sub: string;
  icono: string;
  color: string;
  grupo: string;
  texto: string;
  ejecutar: () => void;
}

/** Paleta de comandos (Ctrl/⌘+K): buscar pantallas y acciones rápidas. */
@Component({
  selector: 'app-command-palette',
  standalone: true,
  imports: [CommonModule, FormsModule, TablerIconsModule],
  templateUrl: './command-palette.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class CommandPaletteComponent {
  @Output() themeChange = new EventEmitter<AppThemeMode>();
  @ViewChild('campo') campo?: ElementRef<HTMLInputElement>;

  consulta = '';
  indice = 0;
  resultados: Comando[] = [];

  constructor(
    public nav: ShellNavService,
    private router: Router,
    private theme: ThemeService,
    private auth: AuthenticationService,
  ) {
    effect(() => {
      if (this.nav.paletaAbierta()) {
        this.consulta = '';
        this.filtrar();
        setTimeout(() => this.campo?.nativeElement.focus(), 30);
      }
    });
  }

  private comandos(): Comando[] {
    const destinos: Comando[] = this.nav.todosLosDestinos().map((d) => ({
      titulo: d.titulo,
      sub: d.descripcion,
      icono: d.icono,
      color: d.hub.color,
      grupo: d.hub.titulo,
      texto: `${d.titulo} ${d.descripcion} ${d.hub.titulo} ${d.claves ?? ''}`,
      ejecutar: () => this.router.navigateByUrl(d.ruta),
    }));
    const oscuro = this.theme.getTheme() === 'dark';
    const acciones: Comando[] = [
      {
        titulo: oscuro ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro',
        sub: 'Apariencia del sistema',
        icono: oscuro ? 'sun' : 'moon',
        color: '#ffb020',
        grupo: 'Acciones',
        texto: 'Tema Claro Oscuro Apariencia Modo',
        ejecutar: () => this.themeChange.emit(this.theme.toggle()),
      },
      {
        titulo: 'Cerrar Sesión',
        sub: 'Salir de forma segura',
        icono: 'logout',
        color: '#ff5d73',
        grupo: 'Acciones',
        texto: 'Salir Logout Cerrar Sesion',
        ejecutar: () => this.auth.logout().subscribe(),
      },
    ];
    return [...destinos, ...acciones];
  }

  private normalizar(s: string): string {
    return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  }

  filtrar(): void {
    const q = this.normalizar(this.consulta.trim());
    const todos = this.comandos();
    this.resultados = q
      ? todos.filter((c) =>
          q.split(/\s+/).every((p) => this.normalizar(c.texto).includes(p)),
        )
      : todos;
    this.indice = 0;
  }

  teclado(e: KeyboardEvent): void {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.indice = Math.min(this.indice + 1, this.resultados.length - 1);
      this.scrollActivo();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.indice = Math.max(this.indice - 1, 0);
      this.scrollActivo();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const c = this.resultados[this.indice];
      if (c) this.ejecutar(c);
    } else if (e.key === 'Escape') {
      this.nav.cerrarPaleta();
    }
  }

  ejecutar(c: Comando): void {
    this.nav.cerrarPaleta();
    c.ejecutar();
  }

  private scrollActivo(): void {
    setTimeout(() =>
      document
        .querySelector('.st-palette__item.is-active')
        ?.scrollIntoView({ block: 'nearest' }),
    );
  }
}
