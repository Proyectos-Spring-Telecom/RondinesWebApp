import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SupervisionService {

  constructor(private http: HttpClient) { }

  obtenerSupervisionData(page: number, pageSize: number): Observable<any> {
    return this.http.get(`${environment.API_SECURITY}/supervision/${page}/${pageSize}`);
  }

  obtenerSupervision(filtros?: {
    guardia?: string;
    zona?: string;
    turno?: string;
  }): Observable<any> {
    let params = new HttpParams();
    if (filtros?.guardia) {
      params = params.set('guardia', filtros.guardia);
    }
    if (filtros?.zona) {
      params = params.set('zona', filtros.zona);
    }
    if (filtros?.turno) {
      params = params.set('turno', filtros.turno);
    }
    return this.http.get(`${environment.API_SECURITY}/supervision/list`, { params });
  }

  reasignar(id: number, data: { idGuardia: number; guardia?: string }): Observable<any> {
    return this.http.patch(`${environment.API_SECURITY}/supervision/reasignar/${id}`, data);
  }
}
