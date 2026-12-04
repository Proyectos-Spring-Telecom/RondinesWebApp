import { Component } from '@angular/core';
import { Routes } from '@angular/router';
import {
  CatalogoConfig,
  StCatalogoComponent,
  catalogoRoutes,
} from 'src/app/shared/sentinel/st-catalogo.component';
import { TurnosService } from 'src/app/services/moduleService/sentinel-catalogos.service';

/** Turnos de servicio (operación 24/7 con plantillas rotativas). */
@Component({
  selector: 'app-turnos',
  standalone: true,
  imports: [StCatalogoComponent],
  template: `<st-catalogo [config]="config"></st-catalogo>`,
})
export class TurnosComponent {
  config: CatalogoConfig;

  constructor(api: TurnosService) {
    const horas = (t: any) => {
      if (!t.horaInicio || !t.horaFin) return 0;
      const [hi, mi] = String(t.horaInicio).split(':').map(Number);
      const [hf, mf] = String(t.horaFin).split(':').map(Number);
      let d = hf * 60 + mf - (hi * 60 + mi);
      if (d <= 0) d += 24 * 60;
      return d / 60;
    };

    this.config = {
      titulo: 'Turnos',
      singular: 'Turno',
      descripcion: 'Horarios de servicio, días y tolerancia de entrada para la plantilla de guardias.',
      icono: 'clock-hour-8',
      hub: 'Operación',
      color: '#f472b6',
      api,
      kpis: (f) => [
        { etiqueta: 'Turnos', valor: f.length, icono: 'clock-hour-8', color: '#f472b6' },
        { etiqueta: 'Activos', valor: f.filter((x) => x.estatus === 1).length, icono: 'circle-check', color: '#10d9a0' },
        {
          etiqueta: 'Cobertura Diaria',
          valor: `${Math.min(24, f.filter((x) => x.estatus === 1).reduce((a, t) => a + horas(t), 0))} h`,
          icono: '24-hours',
          color: 'var(--st-brand)',
        },
      ],
      columnas: [
        { campo: 'nombre', titulo: 'Turno' },
        { campo: 'horario', titulo: 'Horario', calcular: (t) => `${t.horaInicio ?? '--'} – ${t.horaFin ?? '--'}` },
        { campo: 'duracion', titulo: 'Duración', calcular: (t) => `${horas(t)} h`, ocultarEnMovil: true },
        { campo: 'dias', titulo: 'Días', tipo: 'chip', tono: () => 'brand' },
        { campo: 'toleranciaMin', titulo: 'Tolerancia (Min)', tipo: 'numero', ocultarEnMovil: true },
        { campo: 'estatus', titulo: 'Estatus', tipo: 'estatus' },
      ],
      campos: [
        { campo: 'nombre', etiqueta: 'Nombre', tipo: 'text', icono: 'tag', requerido: true, ancho: 'full', placeholder: 'Ej. Matutino, Nocturno 12x12' },
        { campo: 'horaInicio', etiqueta: 'Hora De Entrada', tipo: 'time', icono: 'clock-play', requerido: true },
        { campo: 'horaFin', etiqueta: 'Hora De Salida', tipo: 'time', icono: 'clock-stop', requerido: true },
        {
          campo: 'dias',
          etiqueta: 'Días',
          tipo: 'select',
          icono: 'calendar-week',
          requerido: true,
          opciones: [
            { valor: 'Lun-Vie', texto: 'Lunes A Viernes' },
            { valor: 'Lun-Sáb', texto: 'Lunes A Sábado' },
            { valor: 'Todos', texto: 'Todos Los Días' },
            { valor: 'Fin de semana', texto: 'Fin De Semana' },
            { valor: '24x24', texto: 'Rol 24x24' },
            { valor: '12x12', texto: 'Rol 12x12' },
          ],
        },
        { campo: 'toleranciaMin', etiqueta: 'Tolerancia De Entrada (Min)', tipo: 'number', icono: 'hourglass', requerido: true, min: 0, max: 120, defecto: 10 },
      ],
    };
  }
}

export const TurnosRoutes: Routes = catalogoRoutes(TurnosComponent);
