import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { routeAnimation } from 'src/app/pipe/module-open.animation';
import { AccesosService } from 'src/app/services/moduleService/accesos.service';
import Swal from 'sweetalert2';
import { CampoFaltante, alertaCamposFaltantes } from 'src/app/shared/sentinel/st-faltantes';

@Component({
  selector: 'app-agregar-acceso',
  templateUrl: './agregar-acceso.component.html',
  styleUrl: './agregar-acceso.component.scss',
  standalone: false,
  animations: [routeAnimation],
})
export class AgregarAccesoComponent implements OnInit {
  public submitButton: string = 'Guardar';
  public loading: boolean = false;
  public accesoForm: FormGroup;
  public idAcceso: number;
  public title = 'Agregar Acceso';

  constructor(
    private fb: FormBuilder,
    private accesosService: AccesosService,
    private activatedRouted: ActivatedRoute,
    private route: Router
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.activatedRouted.params.subscribe((params) => {
      this.idAcceso = params['idAcceso'];
      if (this.idAcceso) {
        this.title = 'Actualizar Acceso';
        this.obtenerAcceso();
      }
    });
  }

  obtenerAcceso() {
    this.accesosService.obtenerAcceso(this.idAcceso).subscribe((response: any) => {
      const data = response?.data ?? response;
      this.accesoForm.patchValue({
        nombre: data.nombre ?? data.nombreVisitante ?? '',
        identificacion: data.identificacion ?? data.documento ?? '',
        placa: data.placa ?? data.placaVehiculo ?? '',
        gafete: data.gafete ?? '',
        frecuente: !!data.frecuente,
        vigenciaHasta: data.vigenciaHasta ?? null,
        hora: data.hora ?? data.fechaHora ?? null,
        tipo: data.tipo ?? data.tipoPersona ?? 'Visitante',
        tipoRegistro: data.tipoRegistro ?? data.movimiento ?? 'Entrada',
        estatus: data.estatus ?? 1,
      });
    });
  }

  initForm() {
    this.accesoForm = this.fb.group({
      nombre: ['', Validators.required],
      identificacion: ['', Validators.required],
      placa: [''],
      gafete: [''],
      frecuente: [false],
      vigenciaHasta: [null],
      hora: [null, Validators.required],
      tipo: [null, Validators.required],
      tipoRegistro: [null, Validators.required],
      estatus: [1],
    });
  }

  // ------------------------------------------------------------------
  //  Apoyo visual del formulario
  // ------------------------------------------------------------------
  readonly movimientos = [
    { valor: 'Entrada', texto: 'Entrada', icono: 'login', tono: 'ok' },
    { valor: 'Salida', texto: 'Salida', icono: 'logout', tono: 'warn' },
  ];

  readonly tipos = [
    { valor: 'Visitante', texto: 'Visitante', icono: 'person' },
    { valor: 'Vehículo', texto: 'Vehículo', icono: 'directions_car' },
    { valor: 'Proveedor', texto: 'Proveedor', icono: 'local_shipping' },
    { valor: 'Personal', texto: 'Personal', icono: 'badge' },
  ];

  invalido(nombre: string): boolean {
    const c = this.accesoForm.get(nombre);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  val(nombre: string): any {
    return this.accesoForm.get(nombre)?.value;
  }

  elegir(nombre: string, valor: any): void {
    const c = this.accesoForm.get(nombre);
    c?.setValue(valor);
    c?.markAsTouched();
  }

  /** Pone la fecha y hora actuales (registro en caseta al momento). */
  ahora(): void {
    const d = new Date();
    const p = (n: number) => String(n).padStart(2, '0');
    this.elegir('hora', `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:00`);
  }

  get movimientoActual() {
    return this.movimientos.find((m) => m.valor === this.val('tipoRegistro')) ?? null;
  }

  get tipoActual() {
    return this.tipos.find((t) => t.valor === this.val('tipo')) ?? null;
  }

  get pasos(): { texto: string; ok: boolean }[] {
    const lleno = (n: string) => {
      const v = this.val(n);
      return v != null && String(v).trim() !== '';
    };
    return [
      { texto: 'Entrada O Salida', ok: lleno('tipoRegistro') },
      { texto: 'Tipo De Acceso', ok: lleno('tipo') },
      { texto: 'Nombre', ok: lleno('nombre') },
      { texto: 'Identificación', ok: lleno('identificacion') },
      { texto: 'Fecha Y Hora', ok: lleno('hora') },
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
      tipoRegistro: { etiqueta: 'Entrada O Salida', seccion: 'Movimiento', icono: 'swap_horiz', selector: '.rf-states--mov' },
      tipo: { etiqueta: 'Tipo De Acceso', seccion: 'Movimiento', icono: 'category', selector: '.rf-states--tipo' },
      nombre: { etiqueta: 'Nombre Completo', seccion: 'Persona', icono: 'person', selector: '#accNombre' },
      identificacion: { etiqueta: 'Identificación', seccion: 'Persona', icono: 'badge', selector: '#accIdentificacion' },
      hora: { etiqueta: 'Fecha Y Hora', seccion: 'Registro', icono: 'schedule', selector: '#accHora' },
    };
    const faltantes = Object.keys(info)
      .filter((k) => this.accesoForm.get(k)?.invalid)
      .map((k) => info[k]);
    alertaCamposFaltantes(faltantes, {
      mensaje: 'Para registrar el acceso completa estos datos. Presiona uno para ir directo a él.',
    });
  }

  submit() {
    this.submitButton = 'Cargando...';
    this.loading = true;
    if (this.idAcceso) {
      this.actualizar();
    } else {
      this.agregar();
    }
  }

  agregar() {
    this.submitButton = 'Cargando...';
    this.loading = true;
    if (this.accesoForm.invalid) {
      this.submitButton = 'Guardar';
      this.loading = false;
      this.accesoForm.markAllAsTouched();
      this.mostrarCamposFaltantes();
      return;
    }
    this.accesosService.agregarAcceso(this.accesoForm.value).subscribe(
      () => {
        this.submitButton = 'Guardar';
        this.loading = false;
        Swal.fire({
          title: '¡Operación Exitosa!',
          text: `Se registró el acceso de manera exitosa.`,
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
    if (this.accesoForm.invalid) {
      this.submitButton = 'Guardar';
      this.loading = false;
      this.accesoForm.markAllAsTouched();
      this.mostrarCamposFaltantes();
      return;
    }
    this.accesosService.actualizarAcceso(this.idAcceso, this.accesoForm.value).subscribe(
      () => {
        this.submitButton = 'Guardar';
        this.loading = false;
        Swal.fire({
          background: '#141a21',
          title: '¡Operación Exitosa!',
          text: `Los datos del acceso se actualizaron correctamente.`,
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
    this.route.navigateByUrl('/accesos');
  }
}
