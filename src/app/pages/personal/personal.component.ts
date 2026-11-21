import { Component } from '@angular/core';
import { Routes } from '@angular/router';
import { map } from 'rxjs';
import {
  CatalogoConfig,
  StCatalogoComponent,
  catalogoRoutes,
} from 'src/app/shared/sentinel/st-catalogo.component';
import {
  PersonalService,
  TurnosService,
} from 'src/app/services/moduleService/sentinel-catalogos.service';

/**
 * Gestión del personal de seguridad: cada elemento queda vinculado a su
 * C.U.I.P., su turno, zona y dispositivo (smartwatch) asignado.
 */
@Component({
  selector: 'app-personal',
  standalone: true,
  imports: [StCatalogoComponent],
  template: `<st-catalogo [config]="config"></st-catalogo>`,
})
export class PersonalComponent {
  config: CatalogoConfig;

  constructor(api: PersonalService, turnos: TurnosService) {
    const tonoEstado = (v: string) =>
      /activo|servicio/i.test(v ?? '') ? 'ok' : /descanso|vacac/i.test(v ?? '') ? 'warn' : /baja/i.test(v ?? '') ? 'danger' : 'muted';

    this.config = {
      titulo: 'Personal De Seguridad',
      singular: 'Guardia',
      descripcion: 'Plantilla de guardias con su C.U.I.P., turno, zona asignada y dispositivo.',
      icono: 'shield-half',
      hub: 'Gestión',
      color: '#f472b6',
      api,
      kpis: (f) => [
        { etiqueta: 'Elementos', valor: f.length, icono: 'users', color: '#f472b6' },
        { etiqueta: 'En Servicio', valor: f.filter((x) => /activo|servicio/i.test(x.estado ?? '')).length, icono: 'shield-check', color: '#10d9a0' },
        { etiqueta: 'Con Smartwatch', valor: f.filter((x) => !!x.dispositivo).length, icono: 'device-watch', color: 'var(--st-brand)' },
        { etiqueta: 'Sin C.U.I.P.', valor: f.filter((x) => !x.cuip).length, icono: 'id-off', color: '#ff5d73' },
      ],
      columnas: [
        {
          campo: 'nombreCompleto',
          titulo: 'Guardia',
          tipo: 'avatar',
          calcular: (g) => [g.nombre, g.apellidoPaterno, g.apellidoMaterno].filter(Boolean).join(' '),
        },
        { campo: 'cuip', titulo: 'C.U.I.P.' },
        { campo: 'turno', titulo: 'Turno', tipo: 'chip', tono: () => 'brand', ocultarEnMovil: true },
        { campo: 'zona', titulo: 'Zona', ocultarEnMovil: true },
        { campo: 'telefono', titulo: 'Teléfono', ocultarEnMovil: true },
        { campo: 'dispositivo', titulo: 'Dispositivo', ocultarEnMovil: true },
        { campo: 'estado', titulo: 'Situación', tipo: 'chip', tono: (v) => tonoEstado(v) as any },
        { campo: 'estatus', titulo: 'Estatus', tipo: 'estatus', ocultarEnMovil: true },
      ],
      campos: [
        { campo: 'nombre', etiqueta: 'Nombre(s)', tipo: 'text', icono: 'user', requerido: true, ancho: 'full' },
        { campo: 'apellidoPaterno', etiqueta: 'Apellido Paterno', tipo: 'text', requerido: true },
        { campo: 'apellidoMaterno', etiqueta: 'Apellido Materno', tipo: 'text' },
        {
          campo: 'cuip',
          etiqueta: 'C.U.I.P.',
          tipo: 'text',
          icono: 'id',
          requerido: true,
          mayusculas: true,
          patron: '^[A-Z0-9]{10,20}$',
          patronMsg: 'La C.U.I.P. debe tener de 10 a 20 caracteres alfanuméricos.',
          ancho: 'full',
          ayuda: 'Clave Única de Identificación del Personal de Seguridad Privada.',
        },
        { campo: 'telefono', etiqueta: 'Teléfono', tipo: 'tel', icono: 'phone', patron: '^[0-9]{10}$', patronMsg: '10 dígitos sin espacios.' },
        { campo: 'correo', etiqueta: 'Correo', tipo: 'email', icono: 'mail' },
        { campo: 'direccion', etiqueta: 'Dirección', tipo: 'text', icono: 'home', ancho: 'full' },
        {
          campo: 'idTurno',
          etiqueta: 'Turno',
          tipo: 'select',
          icono: 'clock-hour-8',
          requerido: true,
          opciones: () =>
            turnos.listar().pipe(
              map((t) => t.filter((x) => Number(x.estatus ?? 1) === 1).map((x) => ({ valor: x.id, texto: `${x.nombre} (${x.horaInicio}–${x.horaFin})` }))),
            ),
        },
        { campo: 'zona', etiqueta: 'Zona Asignada', tipo: 'text', icono: 'map-2' },
        { campo: 'dispositivo', etiqueta: 'Smartwatch / IMEI', tipo: 'text', icono: 'device-watch', ayuda: 'Identificador del reloj para recibir ubicación, NFC y SOS.' },
        {
          campo: 'estado',
          etiqueta: 'Situación',
          tipo: 'select',
          icono: 'flag',
          requerido: true,
          defecto: 'Activo',
          opciones: [
            { valor: 'Activo', texto: 'Activo' },
            { valor: 'Descanso', texto: 'Descanso' },
            { valor: 'Vacaciones', texto: 'Vacaciones' },
            { valor: 'Baja', texto: 'Baja' },
          ],
        },
      ],
    };
  }
}

export const PersonalRoutes: Routes = catalogoRoutes(PersonalComponent);
