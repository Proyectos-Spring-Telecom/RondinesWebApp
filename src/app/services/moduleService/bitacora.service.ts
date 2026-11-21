import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface BitacoraPaginatedItem {
  id: number;
  modulo?: string;
  accion?: string;
  descripcion?: string;
  estatus?: string;
  fechaCreacion?: string;
  nombreUsuario?: string;
  apellidoPaternoUsuario?: string;
  apellidoMaternoUsuario?: string;
  UserNameUsuario?: string;
  nombreModulo?: string;
  descripcionModulo?: string;
}

export interface BitacoraPaginatedResponse {
  data: BitacoraPaginatedItem[];
  paginated: {
    total: number;
    page: number;
    lastPage: number;
  };
}

@Injectable({
  providedIn: 'root',
})
export class BitacoraService {
  private readonly base = `${environment.API_SECURITY}/bitacora`;

  constructor(private http: HttpClient) {}

  obtenerBitacoraPaginada(
    page: number,
    limit: number,
  ): Observable<BitacoraPaginatedResponse> {
    return this.http.get<BitacoraPaginatedResponse>(
      `${this.base}/${page}/${limit}`,
    );
  }
}
