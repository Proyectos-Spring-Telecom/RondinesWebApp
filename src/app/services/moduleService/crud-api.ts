import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';

/** Normaliza respuestas del API a un arreglo ({data: []} | [] | {items: []}). */
export function extraerFilas(resp: any): any[] {
  if (Array.isArray(resp)) return resp;
  if (Array.isArray(resp?.data)) return resp.data;
  if (Array.isArray(resp?.items)) return resp.items;
  if (Array.isArray(resp?.data?.items)) return resp.data.items;
  return [];
}

/**
 * Cliente REST genérico para catálogos con la convención del backend:
 *   GET    /{recurso}/list
 *   GET    /{recurso}/{id}
 *   POST   /{recurso}
 *   PUT    /{recurso}/{id}
 *   DELETE /{recurso}/{id}
 *   PATCH  /{recurso}/estatus/{id}   { estatus }
 */
export class CrudApi<T = any> {
  readonly base: string;

  constructor(protected http: HttpClient, recurso: string) {
    this.base = `${environment.API_SECURITY}/${recurso}`;
  }

  listar(params?: Record<string, string | number | undefined>): Observable<T[]> {
    const limpio: Record<string, string> = {};
    Object.entries(params ?? {}).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') limpio[k] = String(v);
    });
    return this.http
      .get(`${this.base}/list`, { params: limpio })
      .pipe(map((r) => extraerFilas(r) as T[]));
  }

  obtener(id: number | string): Observable<T> {
    return this.http.get<any>(`${this.base}/${id}`).pipe(map((r) => r?.data ?? r));
  }

  crear(data: Partial<T>): Observable<any> {
    return this.http.post(this.base, data);
  }

  actualizar(id: number | string, data: Partial<T>): Observable<any> {
    return this.http.put(`${this.base}/${id}`, data);
  }

  eliminar(id: number | string): Observable<any> {
    return this.http.delete(`${this.base}/${id}`);
  }

  cambiarEstatus(id: number | string, estatus: number): Observable<any> {
    return this.http.patch(`${this.base}/estatus/${id}`, { estatus }, { responseType: 'text' });
  }
}
