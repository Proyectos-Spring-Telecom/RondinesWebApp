import { Component } from '@angular/core';
import { Routes } from '@angular/router';
import {
  CatalogoConfig,
  StCatalogoComponent,
} from 'src/app/shared/sentinel/st-catalogo.component';
import { PuntoControlFormComponent } from './punto-control-form.component';
import { PuntosControlService } from 'src/app/services/moduleService/sentinel-catalogos.service';

/**
 * Puntos de control: cada punto se identifica con una etiqueta NFC/RFID y
 * coordenadas GPS con radio de tolerancia. El guardia debe registrar su
 * paso dentro de la frecuencia definida o se genera una alerta.
 */
@Component({
  selector: 'app-puntos-control',
  standalone: true,
  imports: [StCatalogoComponent],
  template: `<st-catalogo [config]="config"></st-catalogo>`,
})
export class PuntosControlComponent {
  config: CatalogoConfig;

  constructor(api: PuntosControlService) {
    this.config = {
      titulo: 'Puntos De Control',
      singular: 'Punto De Control',
      descripcion: 'Etiquetas NFC y coordenadas GPS que el guardia debe registrar durante su rondín.',
      icono: 'nfc',
      hub: 'Operación',
      color: '#22d3ee',
      api,
      kpis: (f) => [
        { etiqueta: 'Puntos Registrados', valor: f.length, icono: 'map-pins', color: '#22d3ee' },
        { etiqueta: 'Activos', valor: f.filter((x) => x.estatus === 1).length, icono: 'circle-check', color: '#10d9a0' },
        { etiqueta: 'Con GPS', valor: f.filter((x) => x.latitud != null).length, icono: 'gps', color: 'var(--st-brand)' },
        { etiqueta: 'Zonas', valor: new Set(f.map((x) => x.zona)).size, icono: 'map-2', color: '#ffb020' },
      ],
      columnas: [
        { campo: 'nombre', titulo: 'Punto' },
        { campo: 'zona', titulo: 'Zona', tipo: 'chip', tono: () => 'info' },
        { campo: 'codigoNfc', titulo: 'Etiqueta NFC', ocultarEnMovil: true },
        { campo: 'coords', titulo: 'Ubicación', tipo: 'coords', ocultarEnMovil: true },
        { campo: 'radioMetros', titulo: 'Radio (M)', tipo: 'numero', ocultarEnMovil: true },
        { campo: 'frecuenciaMin', titulo: 'Frecuencia (Min)', tipo: 'numero', ocultarEnMovil: true },
        { campo: 'estatus', titulo: 'Estatus', tipo: 'estatus' },
      ],
      campos: [
        { campo: 'nombre', etiqueta: 'Nombre Del Punto', tipo: 'text', icono: 'map-pin', requerido: true, ancho: 'full', placeholder: 'Ej. Caseta norte, Cuarto de máquinas' },
        { campo: 'zona', etiqueta: 'Zona', tipo: 'text', icono: 'map-2', requerido: true, placeholder: 'Ej. Perímetro sur' },
        { campo: 'codigoNfc', etiqueta: 'UID Etiqueta NFC / RFID', tipo: 'text', icono: 'nfc', requerido: true, mayusculas: true, patron: '^[0-9A-F:\\-]{4,40}$', patronMsg: 'Usa el UID hexadecimal de la etiqueta (ej. 04:A2:1B:7C).', placeholder: '04:A2:1B:7C' },
        { campo: 'coords', etiqueta: 'Coordenadas GPS', tipo: 'coords', requerido: true, ayuda: 'Captúralas parado en el punto con «Usar mi ubicación» para mayor precisión.' },
        { campo: 'radioMetros', etiqueta: 'Radio De Tolerancia (M)', tipo: 'number', icono: 'radar', requerido: true, min: 5, max: 500, defecto: 25 },
        { campo: 'frecuenciaMin', etiqueta: 'Frecuencia De Paso (Min)', tipo: 'number', icono: 'clock', requerido: true, min: 5, max: 1440, defecto: 60, ayuda: 'Si no se registra en este tiempo se genera una alerta.' },
        { campo: 'descripcion', etiqueta: 'Instrucciones Para El Guardia', tipo: 'textarea', ancho: 'full', placeholder: 'Qué revisar en este punto…' },
      ],
    };
  }
}

// La lista usa el catálogo genérico; agregar / editar usan el formulario de Operación.
export const PuntosControlRoutes: Routes = [
  { path: '', component: PuntosControlComponent },
  { path: 'agregar', component: PuntoControlFormComponent },
  { path: 'editar/:id', component: PuntoControlFormComponent },
];
