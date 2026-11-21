import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ReportesService {

  constructor(private http: HttpClient) { }

  obtenerReportesData(page: number, pageSize: number): Observable<any> {
    return this.http.get(`${environment.API_SECURITY}/reportes/${page}/${pageSize}`);
  }

  obtenerReportes(filtros?: {
    fechaInicio?: string;
    fechaFin?: string;
    guardia?: string;
    zona?: string;
    tipo?: string;
  }): Observable<any> {
    let params = new HttpParams();
    if (filtros?.fechaInicio) {
      params = params.set('fechaInicio', filtros.fechaInicio);
    }
    if (filtros?.fechaFin) {
      params = params.set('fechaFin', filtros.fechaFin);
    }
    if (filtros?.guardia) {
      params = params.set('guardia', filtros.guardia);
    }
    if (filtros?.zona) {
      params = params.set('zona', filtros.zona);
    }
    if (filtros?.tipo) {
      params = params.set('tipo', filtros.tipo);
    }
    return this.http.get(`${environment.API_SECURITY}/reportes/list`, { params });
  }

  exportarPdf(id: number): Observable<Blob> {
    return this.http.get(`${environment.API_SECURITY}/reportes/${id}/exportar/pdf`, {
      responseType: 'blob',
    });
  }

  exportarExcel(id: number): Observable<Blob> {
    return this.http.get(`${environment.API_SECURITY}/reportes/${id}/exportar/excel`, {
      responseType: 'blob',
    });
  }
}
