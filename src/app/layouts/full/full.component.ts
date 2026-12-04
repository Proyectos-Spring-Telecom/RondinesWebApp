import {
  AfterViewInit,
  Component,
  ElementRef,
  OnInit,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { filter } from 'rxjs/operators';
import { CoreService } from 'src/app/services/core.service';
import { AppSettings } from 'src/app/config';
import { LayoutScrollService } from 'src/app/services/layout-scroll.service';
import { ThemeService } from 'src/app/services/theme.service';
import { AssistantChatComponent } from './shared/assistant-chat/assistant-chat.component';
import { CommandBarComponent } from './shell/command-bar.component';
import { NavDockComponent } from './shell/nav-dock.component';
import { CommandPaletteComponent } from './shell/command-palette.component';
import { ShellNavService } from './shell/shell-nav.service';
import { InactividadService } from 'src/app/services/inactividad.service';

/**
 * Layout principal "Rondines": barra de comando flotante arriba, dock de
 * hubs abajo y paleta de comandos (Ctrl/⌘+K). Sustituye al sidebar +
 * header tradicional de la plantilla.
 */
@Component({
  selector: 'app-full',
  imports: [
    RouterModule,
    CommonModule,
    AssistantChatComponent,
    CommandBarComponent,
    NavDockComponent,
    CommandPaletteComponent,
  ],
  templateUrl: './full.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class FullComponent implements OnInit, AfterViewInit {
  readonly anio = new Date().getFullYear();

  @ViewChild('mainScroll') private mainScroll?: ElementRef<HTMLDivElement>;

  get options(): AppSettings {
    return this.settings.getOptions();
  }

  constructor(
    private settings: CoreService,
    private router: Router,
    private layoutScroll: LayoutScrollService,
    private themeService: ThemeService,
    shellNav: ShellNavService,
    inactividad: InactividadService,
  ) {
    // Cierre automático de sesión por inactividad (PDF: Control De Sesiones).
    inactividad.iniciar();
    // Los permisos pueden cambiar entre sesiones.
    shellNav.invalidar();
    this.aplicarTema();
  }

  ngOnInit(): void {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        queueMicrotask(() => this.layoutScroll.scrollToTop('auto'));
      });
  }

  ngAfterViewInit(): void {
    const el = this.mainScroll?.nativeElement;
    if (el) this.layoutScroll.register(el);
  }

  aplicarTema(): void {
    this.themeService.applyToDocument();
    const html = document.documentElement;
    html.classList.forEach((c) => c.endsWith('_theme') && html.classList.remove(c));
    html.classList.add(this.options.activeTheme);
  }
}
