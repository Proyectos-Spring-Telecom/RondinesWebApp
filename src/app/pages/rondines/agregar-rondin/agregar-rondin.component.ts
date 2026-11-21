import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { routeAnimation } from 'src/app/pipe/module-open.animation';
import { RondinesService } from 'src/app/services/moduleService/rondines.service';
import Swal from 'sweetalert2';
import { CampoFaltante, alertaCamposFaltantes } from 'src/app/shared/sentinel/st-faltantes';

@Component({
  selector: 'app-agregar-rondin',
  templateUrl: './agregar-rondin.component.html',
  styleUrl: './agregar-rondin.component.scss',
  standalone: false,
  animations: [routeAnimation],
})
export class AgregarRondinComponent implements OnInit {
  public submitButton: string = 'Guardar';
  public loading: boolean = false;
  public rondinForm: FormGroup;
  public idRondin: number;
  public title = 'Agregar Rondín';

  constructor(
    private fb: FormBuilder,
    private rondinesService: RondinesService,
    private activatedRouted: ActivatedRoute,
    private route: Router
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.activatedRouted.params.subscribe((params) => {
      this.idRondin = params['idRondin'];
      if (this.idRondin) {
        this.title = 'Actualizar Rondín';
        this.obtenerRondin();
      }
    });
  }

  get puntosControl(): FormArray {
    return this.rondinForm.get('puntosControl') as FormArray;
  }

  crearPuntoControl(data?: any): FormGroup {
    return this.fb.group({
      nombre: [data?.nombre ?? '', Validators.required],
      orden: [data?.orden ?? 1, Validators.required],
      latitud: [data?.latitud ?? null],
      longitud: [data?.longitud ?? null],
    });
  }

  agregarPuntoControl(): void {
    this.puntosControl.push(this.crearPuntoControl({ orden: this.puntosControl.length + 1 }));
  }

  eliminarPuntoControl(index: number): void {
    if (this.puntosControl.length === 1) return;
    this.puntosControl.removeAt(index);
    this.renumerar();
  }

  /** Mueve un punto arriba (-1) o abajo (+1) y renumera el orden. */
  moverPunto(index: number, dir: -1 | 1): void {
    const destino = index + dir;
    if (destino < 0 || destino >= this.puntosControl.length) return;
    const ctrl = this.puntosControl.at(index);
    this.puntosControl.removeAt(index);
    this.puntosControl.insert(destino, ctrl);
    this.renumerar();
  }

  private renumerar(): void {
    this.puntosControl.controls.forEach((c, i) => c.get('orden')?.setValue(i + 1, { emitEvent: false }));
  }

  // ------------------------------------------------------------------
  //  Apoyo visual del formulario
  // ------------------------------------------------------------------
  readonly estados = [
    { valor: 'Asignado', texto: 'Asignado', icono: 'assignment_ind', tono: 'info' },
    { valor: 'Pendiente', texto: 'Pendiente', icono: 'schedule', tono: 'warn' },
    { valor: 'En curso', texto: 'En Curso', icono: 'directions_walk', tono: 'brand' },
    { valor: 'Finalizado', texto: 'Finalizado', icono: 'task_alt', tono: 'ok' },
  ];


  /** ¿El control está inválido y ya se tocó? */
  invalido(nombre: string, grupo: any = this.rondinForm): boolean {
    const c = grupo.get(nombre);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  val(nombre: string): any {
    return this.rondinForm.get(nombre)?.value;
  }

  get estadoActual() {
    return this.estados.find((e) => e.valor === this.val('estado')) ?? null;
  }

  /** Duración legible entre inicio y fin ("2 h 30 min"). */
  get duracion(): string | null {
    const i = this.val('fechaInicio');
    const f = this.val('fechaFin');
    if (!i || !f) return null;
    const ms = new Date(f).getTime() - new Date(i).getTime();
    if (isNaN(ms) || ms <= 0) return null;
    const min = Math.round(ms / 60000);
    const h = Math.floor(min / 60);
    const m = min % 60;
    return h ? (m ? `${h} h ${m} min` : `${h} h`) : `${m} min`;
  }

  get finAntesDeInicio(): boolean {
    const i = this.val('fechaInicio');
    const f = this.val('fechaFin');
    return !!i && !!f && new Date(f).getTime() <= new Date(i).getTime();
  }

  /** Avance de captura para el resumen. */
  get pasos(): { texto: string; ok: boolean }[] {
    const lleno = (n: string) => {
      const v = this.val(n);
      return v != null && String(v).trim() !== '';
    };
    const puntosOk =
      this.puntosControl.length > 0 &&
      this.puntosControl.controls.every((c) => String(c.get('nombre')?.value ?? '').trim() !== '');
    return [
      { texto: 'Guardia Asignado', ok: lleno('guardia') },
      { texto: 'Ruta Y Zona', ok: lleno('ruta') && lleno('zona') },
      { texto: 'Horario De Inicio', ok: lleno('fechaInicio') },
      { texto: 'Estado Del Rondín', ok: lleno('estado') },
      { texto: 'Puntos De Control', ok: puntosOk },
    ];
  }

  get pasosListos(): number {
    return this.pasos.filter((x) => x.ok).length;
  }

  get avance(): number {
    const p = this.pasos;
    return Math.round((p.filter((x) => x.ok).length / p.length) * 100);
  }

  nombrePunto(i: number): string {
    return String(this.puntosControl.at(i)?.get('nombre')?.value ?? '').trim();
  }

  coordsPunto(i: number): string | null {
    const g = this.puntosControl.at(i);
    const lat = g?.get('latitud')?.value;
    const lng = g?.get('longitud')?.value;
    return lat != null && lng != null ? `${Number(lat).toFixed(5)}, ${Number(lng).toFixed(5)}` : null;
  }

  /** Índice del punto cuya ubicación se edita en el mapa (null = cerrado). */
  puntoEnMapa: number | null = null;

  abrirMapa(i: number): void {
    this.puntoEnMapa = i;
  }

  confirmarUbicacion(c: { lat: number; lng: number }): void {
    if (this.puntoEnMapa === null) return;
    this.puntosControl.at(this.puntoEnMapa).patchValue({ latitud: c.lat, longitud: c.lng });
    this.puntoEnMapa = null;
  }

  quitarUbicacion(i: number): void {
    this.puntosControl.at(i).patchValue({ latitud: null, longitud: null });
  }

  obtenerRondin() {
    this.rondinesService.obtenerRondin(this.idRondin).subscribe((response: any) => {
      const data = response?.data ?? response;
      this.rondinForm.patchValue({
        guardia: data.guardia ?? data.nombreGuardia ?? '',
        idGuardia: data.idGuardia ?? null,
        ruta: data.ruta ?? data.nombreRuta ?? '',
        zona: data.zona ?? data.nombreZona ?? '',
        estado: data.estado ?? 'Asignado',
        fechaInicio: data.fechaInicio ?? null,
        fechaFin: data.fechaFin ?? null,
        estatus: data.estatus ?? 1,
      });
      this.puntosControl.clear();
      const puntos = Array.isArray(data.puntosControl) ? data.puntosControl : [];
      if (puntos.length) {
        [...puntos]
          .sort((a: any, b: any) => (a.orden ?? 0) - (b.orden ?? 0))
          .forEach((p: any) => this.puntosControl.push(this.crearPuntoControl(p)));
        this.renumerar();
      } else {
        this.puntosControl.push(this.crearPuntoControl());
      }
    });
  }

  initForm() {
    this.rondinForm = this.fb.group({
      guardia: ['', Validators.required],
      idGuardia: [null],
      ruta: ['', Validators.required],
      zona: ['', Validators.required],
      estado: [null, Validators.required],
      fechaInicio: [null, Validators.required],
      fechaFin: [null],
      estatus: [1],
      puntosControl: this.fb.array([this.crearPuntoControl({ orden: 1 })]),
    });
  }

  private mostrarCamposFaltantes(): void {
    const info: Record<string, CampoFaltante> = {
      guardia: { etiqueta: 'Guardia', seccion: 'Asignación', icono: 'badge', selector: '#rondinGuardia' },
      ruta: { etiqueta: 'Ruta', seccion: 'Asignación', icono: 'alt_route', selector: '#rondinRuta' },
      zona: { etiqueta: 'Zona', seccion: 'Asignación', icono: 'place', selector: '#rondinZona' },
      fechaInicio: { etiqueta: 'Fecha Y Hora De Inicio', seccion: 'Horario', icono: 'schedule', selector: '#rondinInicio' },
      estado: { etiqueta: 'Estado Del Rondín', seccion: 'Estado', icono: 'flag', selector: '.rf-states' },
    };

    const faltantes: CampoFaltante[] = [];
    Object.keys(info).forEach((key) => {
      const control = this.rondinForm.get(key);
      if (control?.invalid && control.errors?.['required']) faltantes.push(info[key]);
    });
    this.puntosControl.controls.forEach((grupo, index) => {
      if (grupo.get('nombre')?.invalid) {
        faltantes.push({ etiqueta: `Nombre Del Punto ${index + 1}`, seccion: 'Puntos De Control', icono: 'pin_drop', selector: '#puntoNombre' + index });
      }
    });

    alertaCamposFaltantes(faltantes, {
      mensaje: 'Para guardar el rondín completa estos datos. Presiona uno para ir directo a él.',
    });
  }

  submit() {
    this.submitButton = 'Cargando...';
    this.loading = true;
    if (this.idRondin) {
      this.actualizar();
    } else {
      this.agregar();
    }
  }

  agregar() {
    this.submitButton = 'Cargando...';
    this.loading = true;
    if (this.rondinForm.invalid) {
      this.submitButton = 'Guardar';
      this.loading = false;
      this.rondinForm.markAllAsTouched();
      this.mostrarCamposFaltantes();
      return;
    }
    this.rondinesService.agregarRondin(this.rondinForm.value).subscribe(
      () => {
        this.submitButton = 'Guardar';
        this.loading = false;
        Swal.fire({
          title: '¡Operación Exitosa!',
          text: `Se agregó un nuevo rondín de manera exitosa.`,
          icon: 'success',
          background: '#141a21',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'Confirmar',
        }).then((result) => {
          if (result.isConfirmed) {
            setTimeout(() => {
              this.regresar();
            }, 250);
          }
        });
      },
      (error) => {
        this.submitButton = 'Guardar';
        this.loading = false;
        Swal.fire({
          title: '¡Ops!',
          background: '#141a21',
          text: error?.error?.message,
          icon: 'error',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'Confirmar',
        });
      }
    );
  }

  actualizar() {
    this.submitButton = 'Cargando...';
    this.loading = true;
    if (this.rondinForm.invalid) {
      this.submitButton = 'Guardar';
      this.loading = false;
      this.rondinForm.markAllAsTouched();
      this.mostrarCamposFaltantes();
      return;
    }
    this.rondinesService.actualizarRondin(this.idRondin, this.rondinForm.value).subscribe(
      () => {
        this.submitButton = 'Guardar';
        this.loading = false;
        Swal.fire({
          background: '#141a21',
          title: '¡Operación Exitosa!',
          text: `Los datos del rondín se actualizaron correctamente.`,
          icon: 'success',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'Confirmar',
        }).then((result) => {
          if (result.isConfirmed) {
            setTimeout(() => {
              this.regresar();
            }, 250);
          }
        });
      },
      (error) => {
        this.submitButton = 'Actualizar';
        this.loading = false;
        Swal.fire({
          background: '#141a21',
          title: '¡Ops!',
          text: error?.error?.message,
          icon: 'error',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'Confirmar',
        });
      }
    );
  }

  regresar() {
    this.route.navigateByUrl('/rondines');
  }
}
