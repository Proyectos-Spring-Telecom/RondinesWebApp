import {
  Component,
  Input,
  OnInit,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MatIconModule } from '@angular/material/icon';
import {
  DxDataGridComponent,
  DxDataGridModule,
  DxDateBoxModule,
  DxNumberBoxModule,
  DxSelectBoxModule,
  DxTextAreaModule,
  DxTextBoxModule,
} from 'devextreme-angular';
import { Observable, of } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { CrudApi } from 'src/app/services/moduleService/crud-api';
import { exportarGridExcel, exportarGridPdf } from './grid-export';
import { stSwal } from './st-swal';
import { CampoFaltante, alertaCamposFaltantes } from './st-faltantes';

export type TonoChip = 'ok' | 'warn' | 'danger' | 'info' | 'brand' | 'muted';

export interface OpcionCampo {
  valor: any;
  texto: string;
  /** Datos extra de la opción (p. ej. el usuario completo). */
  dato?: any;
}

export interface CampoCatalogo {
  campo: string;
  etiqueta: string;
  tipo: 'text' | 'number' | 'select' | 'time' | 'textarea' | 'email' | 'tel' | 'coords';
  icono?: string;
  requerido?: boolean;
  ancho?: 'full' | 'half' | 'third';
  placeholder?: string;
  ayuda?: string;
  min?: number;
  max?: number;
  patron?: string;
  patronMsg?: string;
  mayusculas?: boolean;
  opciones?: OpcionCampo[] | (() => Observable<OpcionCampo[]>);
  /** Valor por defecto al crear. */
  defecto?: any;
  /** Al elegir una opción del select (p. ej. llenar otros campos). */
  alCambiar?: (opcion: OpcionCampo | undefined, form: FormGroup) => void;
}

export interface ColumnaCatalogo {
  campo: string;
  titulo: string;
  tipo?: 'texto' | 'chip' | 'estatus' | 'numero' | 'coords' | 'avatar';
  ancho?: number;
  ocultarEnMovil?: boolean;
  tono?: (valor: any, fila: any) => TonoChip;
  /** Texto calculado (por ejemplo nombre completo). */
  calcular?: (fila: any) => any;
}

export interface KpiCatalogo {
  etiqueta: string;
  valor: number | string;
  icono: string;
  color: string;
}

export interface CatalogoConfig {
  titulo: string;
  singular: string;
  descripcion: string;
  icono: string;
  hub: string;
  color: string;
  api: CrudApi<any>;
  columnas: ColumnaCatalogo[];
  campos: CampoCatalogo[];
  kpis?: (filas: any[]) => KpiCatalogo[];
  /** Transforma el valor del formulario antes de enviarlo. */
  antesDeGuardar?: (valor: any) => any;
}

/**
 * Pantalla de catálogo reutilizable con dos modos según la ruta:
 *  - lista (''): KPIs, grid con búsqueda/filtros y exportación Excel/PDF.
 *  - formulario ('agregar' | 'editar/:id', data.formulario = true): vista
 *    propia con el mismo diseño que el resto de formularios del sistema.
 * Usar catalogoRoutes(Componente) para declarar las tres rutas.
 */
@Component({
  selector: 'st-catalogo',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TablerIconsModule,
    DxDataGridModule,
    DxTextBoxModule,
    DxSelectBoxModule,
    DxNumberBoxModule,
    DxDateBoxModule,
    DxTextAreaModule,
    MatIconModule,
  ],
  templateUrl: './st-catalogo.component.html',
  styleUrl: './st-catalogo.component.scss',
  encapsulation: ViewEncapsulation.None,
})
export class StCatalogoComponent implements OnInit {
  @Input({ required: true }) config!: CatalogoConfig;
  @ViewChild(DxDataGridComponent) grid?: DxDataGridComponent;

  filas: any[] = [];
  kpis: KpiCatalogo[] = [];
  cargando = false;
  error = '';

  /** true cuando la ruta es agregar / editar. */
  modoFormulario = false;
  editandoId: string | number | null = null;
  cargandoDetalle = false;
  guardando = false;
  form!: FormGroup;
  opciones: Record<string, OpcionCampo[] | undefined> = {};
  ubicando = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.modoFormulario = !!this.route.snapshot.data['formulario'];
    this.construirFormulario();

    if (!this.modoFormulario) {
      this.cargar();
      return;
    }

    this.cargarOpciones();
    const id = this.route.snapshot.paramMap.get('id');
    if (id == null) {
      for (const c of this.config.campos) {
        if (c.defecto !== undefined) this.form.get(c.campo)?.setValue(c.defecto);
      }
      return;
    }

    this.editandoId = id;
    const fila = (history.state ?? {})['fila'];
    if (fila) this.form.patchValue(this.aFormulario(fila));
    this.cargandoDetalle = !fila;
    this.config.api.obtener(id).subscribe({
      next: (det) => {
        if (det) this.form.patchValue(this.aFormulario(det));
        this.cargandoDetalle = false;
      },
      error: () => {
        this.cargandoDetalle = false;
        if (!fila) stSwal.fire({ icon: 'error', title: 'No Se Pudo Cargar El Registro' });
      },
    });
  }

  // ------------------------------------------------------------ Datos
  cargar(): void {
    this.cargando = true;
    this.error = '';
    this.config.api.listar().subscribe({
      next: (filas) => {
        this.filas = filas.map((f) => this.preparar(f));
        this.kpis = this.config.kpis?.(this.filas) ?? [];
        this.cargando = false;
      },
      error: (e) => {
        this.filas = [];
        this.kpis = this.config.kpis?.([]) ?? [];
        this.cargando = false;
        this.error =
          e?.status === 404
            ? 'El servicio aún no está disponible en el API.'
            : 'No fue posible cargar la información.';
      },
    });
  }

  private preparar(f: any): any {
    const fila = { ...f, id: f.id ?? f[`id${this.config.singular.replace(/\s/g, '')}`] };
    fila.estatus = Number(fila.estatus ?? 1);
    for (const c of this.config.columnas) {
      if (c.calcular) fila[c.campo] = c.calcular(fila);
    }
    return fila;
  }

  private cargarOpciones(): void {
    for (const c of this.config.campos) {
      if (!c.opciones) continue;
      const fuente: Observable<OpcionCampo[]> = Array.isArray(c.opciones)
        ? of(c.opciones)
        : c.opciones();
      fuente.subscribe({
        next: (ops: OpcionCampo[]) => (this.opciones[c.campo] = ops),
        error: () => (this.opciones[c.campo] = []),
      });
    }
  }

  // ------------------------------------------------------- Formulario
  private construirFormulario(): void {
    const controles: Record<string, any> = {};
    for (const c of this.config.campos) {
      if (c.tipo === 'coords') {
        controles['latitud'] = [null, c.requerido ? [Validators.required, Validators.min(-90), Validators.max(90)] : [Validators.min(-90), Validators.max(90)]];
        controles['longitud'] = [null, c.requerido ? [Validators.required, Validators.min(-180), Validators.max(180)] : [Validators.min(-180), Validators.max(180)]];
        continue;
      }
      const v: ValidatorFn[] = [];
      if (c.requerido) v.push(Validators.required);
      if (c.tipo === 'email') v.push(Validators.email);
      if (c.min !== undefined) v.push(Validators.min(c.min));
      if (c.max !== undefined) v.push(Validators.max(c.max));
      if (c.patron) v.push(Validators.pattern(c.patron));
      controles[c.campo] = [c.defecto ?? null, v];
    }
    this.form = this.fb.group(controles);
  }

  cambioSelect(c: CampoCatalogo, valor: any): void {
    if (!c.alCambiar) return;
    const op = (this.opciones[c.campo] ?? []).find((o) => o.valor === valor);
    c.alCambiar(op, this.form);
  }

  nuevo(): void {
    this.router.navigate(['agregar'], { relativeTo: this.route });
  }

  editar(fila: any): void {
    this.router.navigate(['editar', fila.id], { relativeTo: this.route, state: { fila } });
  }

  cancelar(): void {
    this.volverALista();
  }

  private volverALista(): void {
    this.router.navigate([this.editandoId != null ? '../..' : '..'], { relativeTo: this.route });
  }

  invalido(campo: string): boolean {
    const c = this.form.get(campo);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  mensajeError(campo: CampoCatalogo, control = campo.campo): string {
    const e = this.form.get(control)?.errors ?? {};
    if (e['required']) return 'Este campo es obligatorio.';
    if (e['email']) return 'Correo no válido.';
    if (e['pattern']) return campo.patronMsg ?? 'Formato no válido.';
    if (e['min']) return `Valor mínimo: ${e['min'].min}.`;
    if (e['max']) return `Valor máximo: ${e['max'].max}.`;
    return 'Valor no válido.';
  }

  aMayusculas(campo: CampoCatalogo): void {
    if (!campo.mayusculas) return;
    const c = this.form.get(campo.campo);
    const v = c?.value;
    if (typeof v === 'string' && v !== v.toUpperCase()) c!.setValue(v.toUpperCase(), { emitEvent: false });
  }

  usarMiUbicacion(): void {
    if (!navigator.geolocation) return;
    this.ubicando = true;
    navigator.geolocation.getCurrentPosition(
      (p) => {
        this.form.patchValue({
          latitud: +p.coords.latitude.toFixed(6),
          longitud: +p.coords.longitude.toFixed(6),
        });
        this.ubicando = false;
      },
      () => {
        this.ubicando = false;
        stSwal.fire({ icon: 'warning', title: 'Ubicación No Disponible', text: 'Permite el acceso a la ubicación o captúrala manualmente.' });
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  get urlMapa(): string | null {
    const { latitud, longitud } = this.form.value;
    return latitud != null && longitud != null
      ? `https://www.google.com/maps?q=${latitud},${longitud}`
      : null;
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.mostrarFaltantes();
      return;
    }
    let valor = this.desdeFormulario({ ...this.form.value });
    if (this.config.antesDeGuardar) valor = this.config.antesDeGuardar(valor);
    this.guardando = true;
    const editando = this.editandoId != null;
    const peticion = editando
      ? this.config.api.actualizar(this.editandoId!, valor)
      : this.config.api.crear(valor);
    peticion.subscribe({
      next: () => {
        this.guardando = false;
        stSwal.fire({
          icon: 'success',
          title: editando ? 'Cambios guardados' : `${this.config.singular} registrado`,
          timer: 1600,
          showConfirmButton: false,
        });
        this.volverALista();
      },
      error: (e) => {
        this.guardando = false;
        stSwal.fire({
          icon: 'error',
          title: 'No Se Pudo Guardar',
          text: e?.error?.message ?? 'Revisa la información e inténtalo de nuevo.',
        });
      },
    });
  }

  alternarEstatus(fila: any): void {
    const activar = fila.estatus === 0;
    stSwal
      .fire({
        icon: 'question',
        title: activar ? `¿Activar ${this.config.singular.toLowerCase()}?` : `¿Desactivar ${this.config.singular.toLowerCase()}?`,
        text: this.textoFila(fila),
        showCancelButton: true,
        confirmButtonText: activar ? 'Activar' : 'Desactivar',
        cancelButtonText: 'Cancelar',
      })
      .then((r) => {
        if (!r.isConfirmed) return;
        this.config.api.cambiarEstatus(fila.id, activar ? 1 : 0).subscribe({
          next: () => this.cargar(),
          error: () => stSwal.fire({ icon: 'error', title: 'No Se Pudo Actualizar El Estatus' }),
        });
      });
  }

  private textoFila(fila: any): string {
    const col = this.config.columnas.find((c) => c.tipo !== 'estatus');
    return col ? String(fila[col.campo] ?? '') : '';
  }

  // --------------------------------------------------------- Exportar
  async exportar(tipo: 'excel' | 'pdf'): Promise<void> {
    const inst = this.grid?.instance;
    if (!inst || !this.filas.length) {
      stSwal.fire({ icon: 'info', title: 'No Hay Datos Para Exportar' });
      return;
    }
    tipo === 'excel'
      ? await exportarGridExcel(inst, this.config.titulo)
      : await exportarGridPdf(inst, this.config.titulo);
  }

  // ------------------------------------------------- Horas (dx-date-box)
  /** "HH:mm" del API → Date para el dx-date-box de tipo time. */
  private aFormulario(datos: any): any {
    const v = { ...datos };
    for (const c of this.config.campos) {
      if (c.tipo !== 'time' || typeof v[c.campo] !== 'string') continue;
      const [h, m] = v[c.campo].split(':').map(Number);
      if (isNaN(h)) continue;
      const d = new Date();
      d.setHours(h, m || 0, 0, 0);
      v[c.campo] = d;
    }
    return v;
  }

  /** Date del dx-date-box → "HH:mm" para el API. */
  private desdeFormulario(valor: any): any {
    for (const c of this.config.campos) {
      const d = valor[c.campo];
      if (c.tipo === 'time' && d instanceof Date) {
        valor[c.campo] = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
      }
    }
    return valor;
  }

  // ---------------------------------------------------------- Helpers
  tono(campo: string, valor: any, fila: any): TonoChip {
    const col = this.config.columnas.find((c) => c.campo === campo);
    return col?.tono ? col.tono(valor, fila) : 'muted';
  }

  iniciales(texto: string): string {
    return (texto ?? '')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0])
      .join('')
      .toUpperCase();
  }

  /** Columnas Bootstrap del campo en la vista de formulario. */
  // ------------------------------------------------ Apoyo visual del formulario
  private lleno(campo: string): boolean {
    const v = this.form?.get(campo)?.value;
    return v != null && String(v).trim() !== '';
  }

  /** Campos obligatorios como pasos de captura. */
  get pasos(): { texto: string; ok: boolean }[] {
    return this.config.campos
      .filter((c) => c.requerido)
      .map((c) => {
        const ctrls = c.tipo === 'coords' ? ['latitud', 'longitud'] : [c.campo];
        return { texto: c.etiqueta, ok: ctrls.every((k) => this.lleno(k) && !!this.form.get(k)?.valid) };
      });
  }

  get pasosListos(): number {
    return this.pasos.filter((p) => p.ok).length;
  }

  get avance(): number {
    const n = this.pasos.length;
    return n ? Math.round((this.pasosListos / n) * 100) : 100;
  }

  /** Texto legible del valor de un campo (en selects, el texto de la opción). */
  textoCampo(c: CampoCatalogo): string {
    const v = this.form?.get(c.campo)?.value;
    if (v == null || String(v).trim() === '') return '';
    if (c.tipo === 'select') return (this.opciones[c.campo] ?? []).find((o) => o.valor === v)?.texto ?? String(v);
    if (v instanceof Date) return v.toTimeString().slice(0, 5);
    return String(v);
  }

  /** Nombre que encabeza el resumen (nombre + apellidos, o el primer texto). */
  get tituloResumen(): string {
    const v = (k: string) => String(this.form?.get(k)?.value ?? '').trim();
    if (this.form?.get('nombre')) {
      return [v('nombre'), v('apellidoPaterno'), v('apellidoMaterno')].filter(Boolean).join(' ');
    }
    const c = this.config.campos.find((x) => x.tipo === 'text');
    return c ? v(c.campo) : '';
  }

  /** Hasta 4 datos clave para los mosaicos del resumen. */
  get camposResumen(): CampoCatalogo[] {
    const omitir = new Set(['nombre', 'apellidoPaterno', 'apellidoMaterno', 'idUsuario']);
    return this.config.campos.filter((c) => c.tipo !== 'coords' && c.tipo !== 'textarea' && !omitir.has(c.campo)).slice(0, 4);
  }

  private mostrarFaltantes(): void {
    const f: CampoFaltante[] = [];
    for (const c of this.config.campos) {
      const ctrls = c.tipo === 'coords' ? ['latitud', 'longitud'] : [c.campo];
      for (const k of ctrls) {
        const ctrl = this.form.get(k);
        if (!ctrl?.invalid) continue;
        const etiqueta = c.tipo === 'coords' ? (k === 'latitud' ? 'Latitud' : 'Longitud') : c.etiqueta;
        f.push({
          etiqueta: ctrl.errors?.['required'] ? etiqueta : etiqueta + ' (Formato Inválido)',
          seccion: 'Datos Del ' + this.config.singular,
          icono: 'edit_note',
          selector: '#f-' + k,
        });
      }
    }
    alertaCamposFaltantes(f, { mensaje: 'Para guardar completa estos datos. Presiona uno para ir directo a él.' });
  }

  colClase(c: CampoCatalogo): string {
    return c.tipo === 'textarea' || c.ancho === 'full'
      ? 'col-12'
      : c.ancho === 'third'
        ? 'col-12 col-md-4'
        : 'col-12 col-md-6';
  }
}

/** Rutas estándar de un catálogo: lista, agregar y editar/:id. */
export function catalogoRoutes(componente: any) {
  return [
    { path: '', component: componente },
    { path: 'agregar', component: componente, data: { formulario: true } },
    { path: 'editar/:id', component: componente, data: { formulario: true } },
  ];
}
