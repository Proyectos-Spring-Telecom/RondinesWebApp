import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { routeAnimation } from 'src/app/pipe/module-open.animation';
import { ModulosService } from 'src/app/services/moduleService/modulos.service';
import { PermisosService } from 'src/app/services/moduleService/permisos.service';
import Swal from 'sweetalert2';
import { CampoFaltante, alertaCamposFaltantes } from 'src/app/shared/sentinel/st-faltantes';

@Component({
  selector: 'app-agregar-permiso',
  templateUrl: './agregar-permiso.component.html',
  styleUrl: './agregar-permiso.component.scss',
  standalone: false,
  animations: [routeAnimation],
})
export class AgregarPermisoComponent implements OnInit {
  public submitButton: string = 'Guardar';
  public loading: boolean = false;
  public listaModulos: any;
  public permisoForm: FormGroup;
  public idPermiso: number;
  public title = 'Agregar Permiso';
  public listaClientes: any[] = [];
  selectedFileName: string = '';
  previewUrl: string | ArrayBuffer | null = null;

  constructor(
    private fb: FormBuilder,
    private permiService: PermisosService,
    private activatedRouted: ActivatedRoute,
    private route: Router,
    private moduSer: ModulosService
  ) {}

  ngOnInit(): void {
    this.obtenerModulo();
    this.initForm();
    this.activatedRouted.params.subscribe((params) => {
      this.idPermiso = params['idPermiso'];
      if (this.idPermiso) {
        this.title = 'Actualizar Permiso';
        this.obtenerPermiso();
      }
    });
  }

  public info: any;
  obtenerModulo() {
    this.moduSer.obtenerModulos().subscribe((response) => {
      this.listaModulos = (response?.data || []).map((m: any) => ({
        ...m,
        id: Number(m.id),
      }));
    });
  }

  obtenerPermiso() {
    this.permiService
      .obtenerPermiso(this.idPermiso)
      .subscribe((response: any) => {
        const idModuloNum =
          response.data?.idModulo != null
            ? Number(response.data.idModulo)
            : response.data?.idModulo2?.id != null
            ? Number(response.data.idModulo2.id)
            : null;

        this.permisoForm.patchValue({
          nombre: response.data.nombre,
          descripcion: response.data.descripcion,
          idModulo: idModuloNum,
        });
      });
  }

  initForm() {
    this.permisoForm = this.fb.group({
      idModulo: [null, Validators.required],
      nombre: ['', Validators.required],
      descripcion: ['', Validators.required],
      estatus: [1]
    });
  }

  // ------------------------------------------------------------------
  //  Apoyo visual del formulario
  // ------------------------------------------------------------------
  invalido(n: string): boolean {
    const c = this.permisoForm.get(n);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  val(n: string): any {
    return this.permisoForm.get(n)?.value;
  }

  get nombreModulo(): string {
    const id = this.val('idModulo');
    return (this.listaModulos || []).find((m: any) => m.id === id)?.nombre || '';
  }

  get pasos(): { texto: string; ok: boolean }[] {
    const lleno = (n: string) => String(this.val(n) ?? '').trim() !== '';
    return [
      { texto: 'Módulo', ok: lleno('idModulo') },
      { texto: 'Nombre', ok: lleno('nombre') },
      { texto: 'Descripción', ok: lleno('descripcion') },
    ];
  }

  get pasosListos(): number {
    return this.pasos.filter((p) => p.ok).length;
  }

  get avance(): number {
    return Math.round((this.pasosListos / this.pasos.length) * 100);
  }

  private mostrarFaltantes(): void {
    const f: CampoFaltante[] = [];
    if (this.permisoForm.get('idModulo')?.invalid) f.push({ etiqueta: 'Módulo', seccion: 'Datos Del Permiso', icono: 'view_module', selector: '#permModulo' });
    if (this.permisoForm.get('nombre')?.invalid) f.push({ etiqueta: 'Nombre Del Permiso', seccion: 'Datos Del Permiso', icono: 'label', selector: '#permNombre' });
    if (this.permisoForm.get('descripcion')?.invalid) f.push({ etiqueta: 'Descripción', seccion: 'Datos Del Permiso', icono: 'notes', selector: '#permDescripcion' });
    alertaCamposFaltantes(f, { mensaje: 'Para guardar el permiso completa estos datos. Presiona uno para ir directo a él.' });
  }

  submit() {
    this.submitButton = 'Cargando...';
    this.loading = true;
    if (this.idPermiso) {
      this.actualizar();
    } else {
      this.agregar();
    }
  }

  agregar() {
    this.submitButton = 'Cargando...';
    this.loading = true;
    if (this.permisoForm.invalid) {
      this.submitButton = 'Guardar';
      this.loading = false;
      this.permisoForm.markAllAsTouched();
      this.mostrarFaltantes();
      return;
    }
    const payload = {
      ...this.permisoForm.value,
      idModulo: Number(this.permisoForm.value.idModulo),
    };
    this.permisoForm.removeControl('id');
    this.permiService.agregarPermiso(payload).subscribe(
      (response: any) => {
        this.submitButton = 'Guardar';
        this.loading = false;
        Swal.fire({
          title: '¡Operación Exitosa!',
          text: `Se agregó un nuevo permiso de manera exitosa.`,
          icon: 'success',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'Confirmar',
          background: '#141a21',
          color: '#ffffff',
        });
        this.regresar();
      },
      (error: any) => {
        this.submitButton = 'Guardar';
        this.loading = false;
        Swal.fire({
          title: '¡Ops!',
          text: `Ocurrió un error al agregar el permiso.`,
          icon: 'error',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'Confirmar',
          background: '#141a21',
          color: '#ffffff',
        });
      }
    );
  }

  actualizar() {
    this.submitButton = 'Cargando...';
    this.loading = true;
    if (this.permisoForm.invalid) {
      this.submitButton = 'Guardar';
      this.loading = false;
      this.permisoForm.markAllAsTouched();
      this.mostrarFaltantes();
      return;
    }
    const payload = {
      ...this.permisoForm.value,
      idModulo: Number(this.permisoForm.value.idModulo),
    };
    this.permiService.actualizarPermiso(this.idPermiso, payload).subscribe(
      (response: any) => {
        this.submitButton = 'Actualizar';
        this.loading = false;
        Swal.fire({
          title: '¡Operación Exitosa!',
          text: `Los datos del permiso se actualizaron correctamente.`,
          icon: 'success',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'Confirmar',
          background: '#141a21',
          color: '#ffffff',
        });
        this.regresar();
      },
      (error: any) => {
        this.submitButton = 'Actualizar';
        this.loading = false;
        Swal.fire({
          title: '¡Ops!',
          text: `Ocurrió un error al actualizar el permiso.`,
          icon: 'error',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'Confirmar',
          background: '#141a21',
          color: '#ffffff',
        });
      }
    );
  }

  regresar() {
    this.route.navigateByUrl('/permisos');
  }
}
