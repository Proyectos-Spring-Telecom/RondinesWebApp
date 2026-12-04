import { Component, ElementRef, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Routes } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import {
  Conversacion,
  Mensaje,
  MensajesService,
} from 'src/app/services/moduleService/sentinel-catalogos.service';

/**
 * Mensajes supervisor ↔ guardia (PDF: "Comunicación directa entre
 * supervisores y personal operativo"). Conversaciones por guardia, avisos
 * generales y mensajes rápidos. Se actualiza cada 10 s.
 */
@Component({
  selector: 'app-mensajes',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './mensajes.component.html',
  styleUrl: './mensajes.component.scss',
  encapsulation: ViewEncapsulation.None,
})
export class MensajesComponent implements OnInit, OnDestroy {
  @ViewChild('hilo') hilo?: ElementRef<HTMLElement>;

  conversaciones: Conversacion[] = [];
  mensajes: Mensaje[] = [];
  /** null = Aviso General. undefined = nada elegido. */
  activa: Conversacion | null | undefined = undefined;

  filtro = '';
  texto = '';
  urgente = false;

  cargando = true;
  cargandoHilo = false;
  enviando = false;
  error = false;

  readonly rapidos = [
    'Reporta Tu Ubicación',
    'Inicia Tu Rondín',
    'Confirma Que Recibiste El Mensaje',
    'Revisa El Punto De Control Pendiente',
    'Comunícate Conmigo De Inmediato',
  ];

  private timer?: ReturnType<typeof setInterval>;

  constructor(private api: MensajesService) {}

  ngOnInit(): void {
    this.cargarConversaciones();
    this.timer = setInterval(() => {
      this.cargarConversaciones(true);
      if (this.activa) this.cargarHilo(true);
    }, 10000);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  // ------------------------------------------------------------- Datos
  cargarConversaciones(silencioso = false): void {
    if (!silencioso) this.cargando = true;
    this.api.conversaciones().subscribe({
      next: (c) => {
        this.conversaciones = c;
        this.error = false;
        this.cargando = false;
      },
      error: () => {
        this.error = true;
        this.cargando = false;
      },
    });
  }

  abrir(c: Conversacion | null): void {
    this.activa = c;
    this.mensajes = [];
    if (c) {
      this.cargarHilo();
      if (c.noLeidos) {
        c.noLeidos = 0;
        this.api.marcarLeidos(c.idUsuario).subscribe({ error: () => {} });
      }
    }
  }

  cargarHilo(silencioso = false): void {
    if (!this.activa) return;
    if (!silencioso) this.cargandoHilo = true;
    const antes = this.mensajes.length;
    this.api.conversacion(this.activa.idUsuario).subscribe({
      next: (m) => {
        this.mensajes = m;
        this.cargandoHilo = false;
        if (m.length !== antes) this.alFinal();
      },
      error: () => (this.cargandoHilo = false),
    });
  }

  enviar(t = this.texto): void {
    const texto = t.trim();
    if (!texto || this.activa === undefined || this.enviando) return;
    this.enviando = true;
    const destino = this.activa ? this.activa.idUsuario : null;
    const prioridad = this.urgente ? 'Urgente' : 'Normal';
    // Se muestra de inmediato; si falla se marca
    const local: Mensaje & { fallo?: boolean } = {
      id: 'tmp-' + Date.now(),
      idRemitente: 0,
      idDestinatario: destino,
      texto,
      fecha: new Date().toISOString(),
      propio: true,
      prioridad,
    };
    this.mensajes = [...this.mensajes, local];
    this.texto = '';
    this.alFinal();
    this.api.enviar({ idDestinatario: destino, texto, prioridad }).subscribe({
      next: () => {
        this.enviando = false;
        this.urgente = false;
        if (this.activa) this.cargarHilo(true);
      },
      error: () => {
        this.enviando = false;
        local.fallo = true;
      },
    });
  }

  teclaEnter(e: KeyboardEvent): void {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      this.enviar();
    }
  }

  // ------------------------------------------------------------- Apoyo
  get filtradas(): Conversacion[] {
    const q = this.filtro.trim().toLowerCase();
    return q
      ? this.conversaciones.filter((c) => `${c.nombre} ${c.rol ?? ''} ${c.zona ?? ''}`.toLowerCase().includes(q))
      : this.conversaciones;
  }

  get totalNoLeidos(): number {
    return this.conversaciones.reduce((a, c) => a + (c.noLeidos || 0), 0);
  }

  get enLinea(): number {
    return this.conversaciones.filter((c) => c.enLinea).length;
  }

  iniciales(n: string): string {
    const p = String(n ?? '').trim().split(/\s+/).filter(Boolean);
    return ((p[0]?.[0] ?? '') + (p[1]?.[0] ?? '')).toUpperCase() || '?';
  }

  hora(f: string): string {
    const d = new Date(f);
    if (Number.isNaN(d.getTime())) return '';
    const hoy = new Date();
    const hh = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    return d.toDateString() === hoy.toDateString() ? hh : `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} ${hh}`;
  }

  /** Separador de día entre mensajes. */
  nuevoDia(i: number): string {
    const d = new Date(this.mensajes[i]?.fecha);
    if (Number.isNaN(d.getTime())) return '';
    const prev = i > 0 ? new Date(this.mensajes[i - 1].fecha) : null;
    if (prev && prev.toDateString() === d.toDateString()) return '';
    const hoy = new Date();
    const ayer = new Date(Date.now() - 864e5);
    if (d.toDateString() === hoy.toDateString()) return 'Hoy';
    if (d.toDateString() === ayer.toDateString()) return 'Ayer';
    return d.toLocaleDateString('es-MX', { day: '2-digit', month: 'long', year: 'numeric' });
  }

  private alFinal(): void {
    setTimeout(() => {
      const el = this.hilo?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }
}

export const MensajesRoutes: Routes = [{ path: '', component: MensajesComponent }];
