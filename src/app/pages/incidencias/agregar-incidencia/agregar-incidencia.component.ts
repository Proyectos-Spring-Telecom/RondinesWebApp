import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { routeAnimation } from 'src/app/pipe/module-open.animation';
import { IncidenciasService } from 'src/app/services/moduleService/incidencias.service';
import Swal from 'sweetalert2';
import { CampoFaltante, alertaCamposFaltantes } from 'src/app/shared/sentinel/st-faltantes';

@Component({
  selector: 'app-agregar-incidencia',
  templateUrl: './agregar-incidencia.component.html',
  styleUrl: './agregar-incidencia.component.scss',
  standalone: false,
  animations: [routeAnimation],
})
export class AgregarIncidenciaComponent implements OnInit {
  public submitButton: string = 'Guardar';
  public loading: boolean = false;
  public incidenciaForm: FormGroup;
  public idIncidencia: number;
  public title = 'Agregar Incidencia';

  constructor(
    private fb: FormBuilder,
    private incidenciasService: IncidenciasService,
    private activatedRouted: ActivatedRoute,
    private route: Router
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.activatedRouted.params.subscribe((params) => {
      this.idIncidencia = params['idIncidencia'];
      if (this.idIncidencia) {
        this.title = 'Actualizar Incidencia';
        this.obtenerIncidencia();
      }
    });
  }

  obtenerIncidencia() {
    this.incidenciasService.obtenerIncidencia(this.idIncidencia).subscribe((response: any) => {
      const data = response?.data ?? response;
      this.incidenciaForm.patchValue({
        tipo: data.tipo ?? '',
        descripcion: data.descripcion ?? '',
        evidencia: data.evidencia ?? data.urlEvidencia ?? '',
        nivelRiesgo: data.nivelRiesgo ?? data.riesgo ?? 'Medio',
        estado: data.estado ?? 'Abierta',
        guardia: data.guardia ?? data.nombreGuardia ?? '',
        zona: data.zona ?? data.nombreZona ?? '',
        fecha: data.fecha ?? data.fechaRegistro ?? null,
        estatus: data.estatus ?? 1,
      });
    });
  }

  initForm() {
    this.incidenciaForm = this.fb.group({
      tipo: [null, Validators.required],
      descripcion: ['', Validators.required],
      evidencia: [''],
      nivelRiesgo: [null, Validators.required],
      estado: ['Abierta'],
      guardia: ['', Validators.required],
      zona: ['', Validators.required],
      fecha: [null, Validators.required],
      estatus: [1],
    });
  }

  // ------------------------------------------------------------------
  //  Apoyo visual del formulario
  // ------------------------------------------------------------------
  readonly tipos = [
    { valor: 'Robo', texto: 'Robo', icono: 'local_police' },
    { valor: 'Intrusión', texto: 'Intrusión', icono: 'person_alert' },
    { valor: 'Falla de equipo', texto: 'Falla De Equipo', icono: 'build' },
    { valor: 'Accidente', texto: 'Accidente', icono: 'personal_injury' },
    { valor: 'Incidente menor', texto: 'Incidente Menor', icono: 'door_open' },
    { valor: 'Otro', texto: 'Otro', icono: 'more_horiz' },
  ];

  readonly riesgos = [
    { valor: 'Bajo', texto: 'Bajo', icono: 'signal_cellular_alt_1_bar', tono: 'ok' },
    { valor: 'Medio', texto: 'Medio', icono: 'signal_cellular_alt_2_bar', tono: 'info' },
    { valor: 'Alto', texto: 'Alto', icono: 'signal_cellular_alt', tono: 'warn' },
    { valor: 'Crítico', texto: 'Crítico', icono: 'crisis_alert', tono: 'danger' },
  ];

  readonly estados = [
    { valor: 'Abierta', texto: 'Abierta', icono: 'error_outline', tono: 'danger' },
    { valor: 'En seguimiento', texto: 'En Seguimiento', icono: 'manage_search', tono: 'warn' },
    { valor: 'Resuelta', texto: 'Resuelta', icono: 'task_alt', tono: 'ok' },
  ];

  invalido(nombre: string): boolean {
    const c = this.incidenciaForm.get(nombre);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  val(nombre: string): any {
    return this.incidenciaForm.get(nombre)?.value;
  }

  elegir(nombre: string, valor: any): void {
    const c = this.incidenciaForm.get(nombre);
    c?.setValue(valor);
    c?.markAsTouched();
  }

  get tipoActual() {
    return this.tipos.find((t) => t.valor === this.val('tipo')) ?? null;
  }

  get riesgoActual() {
    return this.riesgos.find((r) => r.valor === this.val('nivelRiesgo')) ?? null;
  }

  get estadoActual() {
    return this.estados.find((e) => e.valor === this.val('estado')) ?? null;
  }

  get pasos(): { texto: string; ok: boolean }[] {
    const lleno = (n: string) => {
      const v = this.val(n);
      return v != null && String(v).trim() !== '';
    };
    return [
      { texto: 'Tipo De Incidencia', ok: lleno('tipo') },
      { texto: 'Nivel De Riesgo', ok: lleno('nivelRiesgo') },
      { texto: 'Fecha Y Hora', ok: lleno('fecha') },
      { texto: 'Guardia Y Zona', ok: lleno('guardia') && lleno('zona') },
      { texto: 'Descripción', ok: lleno('descripcion') },
    ];
  }

  get pasosListos(): number {
    return this.pasos.filter((x) => x.ok).length;
  }

  get avance(): number {
    return Math.round((this.pasosListos / this.pasos.length) * 100);
  }

  private mostrarCamposFaltantes(): void {
    const info: Record<string, CampoFaltante> = {
      tipo: { etiqueta: 'Tipo De Incidencia', seccion: 'Clasificación', icono: 'category', selector: '.rf-states--tipo' },
      nivelRiesgo: { etiqueta: 'Nivel De Riesgo', seccion: 'Clasificación', icono: 'warning', selector: '.rf-states--riesgo' },
      fecha: { etiqueta: 'Fecha Y Hora', seccion: 'Lugar Y Momento', icono: 'schedule', selector: '#incFecha' },
      guardia: { etiqueta: 'Guardia', seccion: 'Lugar Y Momento', icono: 'badge', selector: '#incGuardia' },
      zona: { etiqueta: 'Zona', seccion: 'Lugar Y Momento', icono: 'place', selector: '#incZona' },
      descripcion: { etiqueta: 'Descripción', seccion: 'Detalle', icono: 'notes', selector: '#incDescripcion' },
    };
    const faltantes = Object.keys(info)
      .filter((k) => this.incidenciaForm.get(k)?.invalid)
      .map((k) => info[k]);
    alertaCamposFaltantes(faltantes, {
      mensaje: 'Para guardar la incidencia completa estos datos. Presiona uno para ir directo a él.',
    });
  }

  submit() {
    this.submitButton = 'Cargando...';
    this.loading = true;
    if (this.idIncidencia) {
      this.actualizar();
    } else {
      this.agregar();
    }
  }

  agregar() {
    this.submitButton = 'Cargando...';
    this.loading = true;
    if (this.incidenciaForm.invalid) {
      this.submitButton = 'Guardar';
      this.loading = false;
      this.incidenciaForm.markAllAsTouched();
      this.mostrarCamposFaltantes();
      return;
    }
    this.incidenciasService.agregarIncidencia(this.incidenciaForm.value).subscribe(
      () => {
        this.submitButton = 'Guardar';
        this.loading = false;
        Swal.fire({
          title: '¡Operación Exitosa!',
          text: `Se agregó una nueva incidencia de manera exitosa.`,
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
    if (this.incidenciaForm.invalid) {
      this.submitButton = 'Guardar';
      this.loading = false;
      this.incidenciaForm.markAllAsTouched();
      this.mostrarCamposFaltantes();
      return;
    }
    this.incidenciasService.actualizarIncidencia(this.idIncidencia, this.incidenciaForm.value).subscribe(
      () => {
        this.submitButton = 'Guardar';
        this.loading = false;
        Swal.fire({
          background: '#141a21',
          title: '¡Operación Exitosa!',
          text: `Los datos de la incidencia se actualizaron correctamente.`,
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
    this.route.navigateByUrl('/incidencias');
  }
}
