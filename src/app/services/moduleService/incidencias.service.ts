import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class IncidenciasService {

  constructor(private http: HttpClient) { }

  hoy(): Observable<any> {
    return this.http.get(`${environment.API_SECURITY}/incidencias/hoy`);
  }

  ultimoHit(): Observable<any> {
    return this.http.get(`${environment.API_SECURITY}/incidencias/ultimo-hit`);
  }

  rangoPaginado(fechainicio: string, fechaFin: string, page: number, limit: number): Observable<any> {
    let params = new HttpParams()
      .set('fechainicio', fechainicio)
      .set('fechaInicio', fechainicio)
      .set('fechaFin', fechaFin)
      .set('page', String(page))
      .set('limit', String(limit));

    return this.http.get(`${environment.API_SECURITY}/incidencias/rango-paginado`, { params });
  }

  obtenerIncidenciasData(page: number, pageSize: number): Observable<any> {
    return this.http.get(`${environment.API_SECURITY}/incidencias/${page}/${pageSize}`);
  }

  obtenerIncidencias(): Observable<any> {
    return this.http.get(`${environment.API_SECURITY}/incidencias/list`);
  }

  agregarIncidencia(data: any) {
    return this.http.post(environment.API_SECURITY + '/incidencias', data);
  }

  eliminarIncidencia(id: Number) {
    return this.http.delete(environment.API_SECURITY + '/incidencias/' + id);
  }

  obtenerIncidencia(id: number): Observable<any> {
    return this.http.get<any>(environment.API_SECURITY + '/incidencias/' + id);
  }

  actualizarIncidencia(id: number, saveForm: any): Observable<any> {
    return this.http.put(`${environment.API_SECURITY}/incidencias/` + id, saveForm);
  }

  private apiUrl = `${environment.API_SECURITY}/incidencias`;
  updateEstatus(id: number, estatus: number): Observable<string> {
    const url = `${this.apiUrl}/estatus/${id}`;
    const body = { estatus };
    return this.http.patch(url, body, { responseType: 'text' }).pipe(
      catchError(error => throwError(() => error))
    );
  }
}
