import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CrudApi, extraerFilas } from './crud-api';

/* ------------------------------------------------------------------ */
/*  Modelos                                                           */
/* ------------------------------------------------------------------ */

export interface PuntoControl {
  id: number;
  nombre: string;
  zona: string;
  /** UID de la etiqueta NFC / RFID instalada en el punto. */
  codigoNfc: string;
  latitud: number | null;
  longitud: number | null;
  /** Radio de tolerancia GPS en metros. */
  radioMetros: number;
  /** Minutos máximos entre lecturas antes de alertar. */
  frecuenciaMin: number;
  descripcion?: string;
  estatus: number;
}

export interface Guardia {
  id: number;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno?: string;
  /** Clave Única de Identificación del Personal de Seguridad Privada. */
  cuip: string;
  telefono?: string;
  correo?: string;
  direccion?: string;
  idTurno?: number | null;
  turno?: string;
  zona?: string;
  /** Identificador del smartwatch / dispositivo asignado. */
  dispositivo?: string;
  estado?: string; // Activo, Descanso, Baja
  estatus: number;
}

export interface Turno {
  id: number;
  nombre: string;
  horaInicio: string; // HH:mm
  horaFin: string; // HH:mm
  dias: string; // "Lun-Vie", "L,M,X"...
  toleranciaMin: number;
  estatus: number;
}

export type TipoAlerta =
  | 'PUNTO_OMITIDO'
  | 'FUERA_DE_TIEMPO'
  | 'PANICO'
  | 'GEOCERCA'
  | 'SIN_SENAL'
  | 'INCIDENCIA';

export interface Alerta {
  id: number;
  tipo: TipoAlerta | string;
  titulo: string;
  descripcion: string;
  guardia: string;
  zona: string;
  fecha: string;
  prioridad: 'Alta' | 'Media' | 'Baja' | string;
  estado: 'Nueva' | 'En atención' | 'Atendida' | string;
  latitud?: number | null;
  longitud?: number | null;
}

export interface PosicionGuardia {
  idGuardia: number;
  guardia: string;
  zona: string;
  turno: string;
  latitud: number;
  longitud: number;
  /** En rondín, Detenido, Sin señal, Pánico */
  estado: string;
  rondin?: string;
  avance?: number; // % de puntos registrados del rondín activo
  bateria?: number;
  ultimaLectura?: string;
}

export interface SesionActiva {
  id: number | string;
  usuario: string;
  rol: string;
  ip: string;
  dispositivo: string;
  inicio: string;
  ultimaActividad: string;
  actual?: boolean;
}

/* ------------------------------------------------------------------ */
/*  Servicios                                                         */
/* ------------------------------------------------------------------ */

@Injectable({ providedIn: 'root' })
export class PuntosControlService extends CrudApi<PuntoControl> {
  constructor(http: HttpClient) {
    super(http, 'puntos-control');
  }
}

@Injectable({ providedIn: 'root' })
export class PersonalService extends CrudApi<Guardia> {
  constructor(http: HttpClient) {
    super(http, 'personal');
  }
}

@Injectable({ providedIn: 'root' })
export class TurnosService extends CrudApi<Turno> {
  constructor(http: HttpClient) {
    super(http, 'turnos');
  }
}

@Injectable({ providedIn: 'root' })
export class AlertasService extends CrudApi<Alerta> {
  constructor(http: HttpClient) {
    super(http, 'alertas');
  }

  /** Marca una alerta como en atención / atendida con comentario. */
  atender(id: number, estado: string, comentario?: string): Observable<any> {
    return this.http.patch(`${this.base}/${id}/atender`, { estado, comentario });
  }
}

@Injectable({ providedIn: 'root' })
export class MonitoreoVivoService {
  private base = `${environment.API_SECURITY}/monitoreo`;

  constructor(private http: HttpClient) {}

  /** Última posición conocida de cada guardia en servicio. */
  posiciones(filtros?: { zona?: string; turno?: string; guardia?: string }): Observable<PosicionGuardia[]> {
    const params: Record<string, string> = {};
    Object.entries(filtros ?? {}).forEach(([k, v]) => v && (params[k] = v));
    return this.http.get(`${this.base}/posiciones`, { params }).pipe(map(extraerFilas));
  }

  /** Recorrido (historial de posiciones) de un guardia en el turno. */
  recorrido(idGuardia: number): Observable<{ latitud: number; longitud: number; fecha: string }[]> {
    return this.http.get(`${this.base}/recorrido/${idGuardia}`).pipe(map(extraerFilas));
  }
}

export type TipoReporte = 'rondines' | 'incidencias' | 'horas-servicio';

export interface FiltrosReporte {
  fechaInicio: string;
  fechaFin: string;
  guardia?: string;
  zona?: string;
  turno?: string;
}

/**
 * Reportes operativos:
 *   GET /reportes/rondines        historial de rondines por guardia
 *   GET /reportes/incidencias     frecuencia de incidencias con evidencia
 *   GET /reportes/horas-servicio  horas programadas vs. cumplidas
 */
@Injectable({ providedIn: 'root' })
export class ReportesOperativosService {
  private base = `${environment.API_SECURITY}/reportes`;

  constructor(private http: HttpClient) {}

  generar(tipo: TipoReporte, filtros: FiltrosReporte): Observable<any[]> {
    const params: Record<string, string> = {};
    Object.entries(filtros).forEach(([k, v]) => v && (params[k] = String(v)));
    return this.http.get(`${this.base}/${tipo}`, { params }).pipe(map(extraerFilas));
  }
}

@Injectable({ providedIn: 'root' })
export class SesionesService {
  private base = `${environment.API_SECURITY}/sesiones`;

  constructor(private http: HttpClient) {}

  activas(): Observable<SesionActiva[]> {
    return this.http.get(`${this.base}/activas`).pipe(map(extraerFilas));
  }

  historial(params?: { fechaInicio?: string; fechaFin?: string; usuario?: string }): Observable<any[]> {
    const p: Record<string, string> = {};
    Object.entries(params ?? {}).forEach(([k, v]) => v && (p[k] = v));
    return this.http.get(`${this.base}/historial`, { params: p }).pipe(map(extraerFilas));
  }

  cerrar(id: number | string): Observable<any> {
    return this.http.delete(`${this.base}/${id}`);
  }
}

/* ------------------------------------------------------------------ */
/*  Entrega De Turno (relevo con novedades)                           */
/* ------------------------------------------------------------------ */
export interface EntregaTurno {
  id: number;
  fecha?: string;
  idGuardiaSaliente: number;
  guardiaSaliente?: string;
  idGuardiaEntrante: number;
  guardiaEntrante?: string;
  idTurno: number;
  turno?: string;
  zona: string;
  novedades: string;
  pendientes?: string;
  equipoEntregado?: string;
  incidenciasAbiertas?: number;
  estado: 'Entregado' | 'Recibido' | 'Con Observaciones';
  estatus: number;
}

@Injectable({ providedIn: 'root' })
export class EntregasTurnoService extends CrudApi<EntregaTurno> {
  constructor(http: HttpClient) {
    super(http, 'entregas-turno');
  }
}

/* ------------------------------------------------------------------ */
/*  Mensajes supervisor ↔ guardia                                     */
/* ------------------------------------------------------------------ */
export interface Conversacion {
  idUsuario: number;
  nombre: string;
  rol?: string;
  zona?: string;
  ultimoMensaje?: string;
  fechaUltimo?: string;
  noLeidos?: number;
  enLinea?: boolean;
}

export interface Mensaje {
  id: number | string;
  idRemitente: number;
  idDestinatario: number | null;
  texto: string;
  fecha: string;
  leido?: boolean;
  /** true cuando lo envió quien consulta. */
  propio?: boolean;
  prioridad?: 'Normal' | 'Urgente';
}

@Injectable({ providedIn: 'root' })
export class MensajesService {
  private base = `${environment.API_SECURITY}/mensajes`;

  constructor(private http: HttpClient) {}

  conversaciones(): Observable<Conversacion[]> {
    return this.http.get(`${this.base}/conversaciones`).pipe(map(extraerFilas));
  }

  conversacion(idUsuario: number): Observable<Mensaje[]> {
    return this.http.get(`${this.base}/conversacion/${idUsuario}`).pipe(map(extraerFilas));
  }

  /** idDestinatario null = aviso general a todos los guardias del cliente. */
  enviar(data: { idDestinatario: number | null; texto: string; prioridad?: 'Normal' | 'Urgente' }): Observable<any> {
    return this.http.post(this.base, data);
  }

  marcarLeidos(idUsuario: number): Observable<any> {
    return this.http.patch(`${this.base}/leidos/${idUsuario}`, {});
  }
}
