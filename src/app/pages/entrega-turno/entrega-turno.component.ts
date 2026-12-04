import { Component } from '@angular/core';
import { Routes } from '@angular/router';
import { map } from 'rxjs';
import {
  CatalogoConfig,
  StCatalogoComponent,
  catalogoRoutes,
} from 'src/app/shared/sentinel/st-catalogo.component';
import {
  EntregasTurnoService,
  PersonalService,
  TurnosService,
} from 'src/app/services/moduleService/sentinel-catalogos.service';

/**
 * Entrega De Turno (PDF: "en los cambios de turno no siempre se entrega un
 * reporte claro al guardia entrante"). El guardia saliente deja por escrito
 * novedades, pendientes y equipo entregado; el entrante lo recibe.
 */
@Component({
  selector: 'app-entrega-turno',
  standalone: true,
  imports: [StCatalogoComponent],
  template: `<st-catalogo [config]="config"></st-catalogo>`,
})
export class EntregaTurnoComponent {
  config: CatalogoConfig;

  constructor(api: EntregasTurnoService, personal: PersonalService, turnos: TurnosService) {
    const nombre = (g: any) => [g.nombre, g.apellidoPaterno, g.apellidoMaterno].filter(Boolean).join(' ');
    const guardias = () =>
      personal.listar().pipe(
        map((l) => l.filter((g: any) => Number(g.estatus ?? 1) === 1).map((g: any) => ({ valor: g.id, texto: nombre(g) }))),
      );
    const tonoEstado = (v: string) => (/recib/i.test(v ?? '') ? 'ok' : /observ/i.test(v ?? '') ? 'warn' : 'info');

    this.config = {
      titulo: 'Entrega De Turno',
      singular: 'Entrega',
      descripcion: 'Relevo entre guardias: novedades, pendientes y equipo entregado al cambiar de turno.',
      icono: 'arrows-exchange',
      hub: 'Operación',
      color: '#0ea5e9',
      api,
      kpis: (f) => [
        { etiqueta: 'Entregas', valor: f.length, icono: 'arrows-exchange', color: '#0ea5e9' },
        { etiqueta: 'Recibidas', valor: f.filter((x) => /recib/i.test(x.estado ?? '')).length, icono: 'circle-check', color: '#10d9a0' },
        { etiqueta: 'Con Observaciones', valor: f.filter((x) => /observ/i.test(x.estado ?? '')).length, icono: 'alert-triangle', color: '#ffb020' },
        { etiqueta: 'Por Recibir', valor: f.filter((x) => /^entregad/i.test(x.estado ?? '')).length, icono: 'clock', color: 'var(--st-brand)' },
      ],
      columnas: [
        { campo: 'fecha', titulo: 'Fecha' },
        { campo: 'guardiaSaliente', titulo: 'Entrega', tipo: 'avatar' },
        { campo: 'guardiaEntrante', titulo: 'Recibe', tipo: 'avatar' },
        { campo: 'turno', titulo: 'Turno', tipo: 'chip', tono: () => 'brand', ocultarEnMovil: true },
        { campo: 'zona', titulo: 'Zona', ocultarEnMovil: true },
        { campo: 'novedades', titulo: 'Novedades', ocultarEnMovil: true },
        { campo: 'estado', titulo: 'Estado', tipo: 'chip', tono: (v) => tonoEstado(v) as any },
      ],
      campos: [
        { campo: 'idGuardiaSaliente', etiqueta: 'Guardia Que Entrega', tipo: 'select', icono: 'user-minus', requerido: true, opciones: guardias, placeholder: 'Selecciona Al Guardia Saliente' },
        { campo: 'idGuardiaEntrante', etiqueta: 'Guardia Que Recibe', tipo: 'select', icono: 'user-plus', requerido: true, opciones: guardias, placeholder: 'Selecciona Al Guardia Entrante' },
        {
          campo: 'idTurno',
          etiqueta: 'Turno Que Termina',
          tipo: 'select',
          icono: 'clock-hour-8',
          requerido: true,
          opciones: () => turnos.listar().pipe(map((t) => t.map((x) => ({ valor: x.id, texto: `${x.nombre} (${x.horaInicio}–${x.horaFin})` })))),
        },
        { campo: 'zona', etiqueta: 'Zona', tipo: 'text', icono: 'map-2', requerido: true, placeholder: 'Ej. Caseta Principal' },
        { campo: 'novedades', etiqueta: 'Novedades Del Turno', tipo: 'textarea', icono: 'notes', requerido: true, placeholder: 'Qué pasó durante el turno: incidentes, visitas, fallas, avisos del cliente…' },
        { campo: 'pendientes', etiqueta: 'Pendientes Para El Relevo', tipo: 'textarea', icono: 'list-check', placeholder: 'Lo que el guardia entrante debe atender o vigilar.' },
        { campo: 'equipoEntregado', etiqueta: 'Equipo Entregado', tipo: 'text', icono: 'tools', ancho: 'full', placeholder: 'Ej. Radio 2, llaves de bodega, 10 gafetes, lámpara' },
        { campo: 'incidenciasAbiertas', etiqueta: 'Incidencias Abiertas', tipo: 'number', icono: 'alert-triangle', min: 0, defecto: 0 },
        {
          campo: 'estado',
          etiqueta: 'Estado',
          tipo: 'select',
          icono: 'flag',
          requerido: true,
          defecto: 'Entregado',
          opciones: [
            { valor: 'Entregado', texto: 'Entregado' },
            { valor: 'Recibido', texto: 'Recibido' },
            { valor: 'Con Observaciones', texto: 'Con Observaciones' },
          ],
        },
      ],
    };
  }
}

export const EntregaTurnoRoutes: Routes = catalogoRoutes(EntregaTurnoComponent);
