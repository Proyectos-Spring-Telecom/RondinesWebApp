import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { CoreService } from './core.service';

export type AppThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'inmuebles-app-theme';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  constructor(private core: CoreService) {
    // Respeta la última elección del usuario; si no hay, usa la preferencia
    // del sistema operativo (oscuro por defecto).
    const prefiereClaro =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: light)').matches;
    const inicial: AppThemeMode =
      this.readStoredTheme() ?? (prefiereClaro ? 'light' : 'dark');
    this.core.setOptions({ theme: inicial });
    this.applyToDocument(inicial);
  }

  getTheme(): AppThemeMode {
    return this.core.getOptions().theme === 'light' ? 'light' : 'dark';
  }

  /** Emite cada vez que cambia el tema (para re-pintar gráficas, mapas, etc.). */
  readonly cambios$ = new Subject<AppThemeMode>();

  setTheme(theme: AppThemeMode): void {
    this.core.setOptions({ theme });
    this.persist(theme);
    this.applyToDocument(theme);
    this.cambios$.next(theme);
  }

  toggle(): AppThemeMode {
    const next: AppThemeMode = this.getTheme() === 'light' ? 'dark' : 'light';
    this.setTheme(next);
    return next;
  }

  /** Aplica clases en <html> (dark-theme | light-theme). */
  applyToDocument(theme: AppThemeMode = this.getTheme()): void {
    const html = document.documentElement;
    if (theme === 'dark') {
      html.classList.add('dark-theme');
      html.classList.remove('light-theme');
    } else {
      html.classList.remove('dark-theme');
      html.classList.add('light-theme');
    }
  }

  private persist(theme: AppThemeMode): void {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      /* ignore quota / private mode */
    }
  }

  private readStoredTheme(): AppThemeMode | null {
    try {
      const v = localStorage.getItem(THEME_STORAGE_KEY);
      if (v === 'light' || v === 'dark') return v;
    } catch {
      /* ignore */
    }
    return null;
  }
}
