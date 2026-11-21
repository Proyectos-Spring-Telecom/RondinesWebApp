import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class RondinesService {

  constructor(private http: HttpClient) { }

  obtenerRondinesData(page: number, pageSize: number): Observable<any> {
    return this.http.get(`${environment.API_SECURITY}/rondines/${page}/${pageSize}`);
  }

  obtenerRondines(): Observable<any> {
    return this.http.get(`${environment.API_SECURITY}/rondines/list`);
  }

  agregarRondin(data: any) {
    return this.http.post(environment.API_SECURITY + '/rondines', data);
  }

  eliminarRondin(id: Number) {
    return this.http.delete(environment.API_SECURITY + '/rondines/' + id);
  }

  obtenerRondin(id: number): Observable<any> {
    return this.http.get<any>(environment.API_SECURITY + '/rondines/' + id);
  }

  actualizarRondin(id: number, saveForm: any): Observable<any> {
    return this.http.put(`${environment.API_SECURITY}/rondines/` + id, saveForm);
  }

  private apiUrl = `${environment.API_SECURITY}/rondines`;
  updateEstatus(id: number, estatus: number): Observable<string> {
    const url = `${this.apiUrl}/estatus/${id}`;
    const body = { estatus };
    return this.http.patch(url, body, { responseType: 'text' }).pipe(
      catchError(error => throwError(() => error))
    );
  }
}
