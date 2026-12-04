import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { routeAnimation } from 'src/app/pipe/module-open.animation';
import { RolesService } from 'src/app/services/moduleService/roles.service';
import Swal from 'sweetalert2';
import { CampoFaltante, alertaCamposFaltantes } from 'src/app/shared/sentinel/st-faltantes';

@Component({
  selector: 'app-agregar-rol',
  templateUrl: './agregar-rol.component.html',
  styleUrl: './agregar-rol.component.scss',
  standalone: false,
  animations: [routeAnimation],
})
export class AgregarRolComponent implements OnInit {
  public submitButton: string = 'Guardar';
  public loading: boolean = false;
  public rolForm: FormGroup;
  public idRol: number;
  public title = 'Agregar Rol';
  public listaClientes: any[] = [];
  selectedFileName: string = '';
  previewUrl: string | ArrayBuffer | null = null;

  constructor(
    private fb: FormBuilder,
    private rolService: RolesService,
    private activatedRouted: ActivatedRoute,
    private route: Router
  ) {}

  ngOnInit(): void {
    // this.obtenerClientes()
    this.initForm();
    this.activatedRouted.params.subscribe((params) => {
      this.idRol = params['idRol'];
      if (this.idRol) {
        this.title = 'Actualizar Rol';
        this.obtenerRol();
      }
    });
  }

  obtenerRol() {
    this.rolService.obtenerRole(this.idRol).subscribe((response: any) => {
      this.rolForm.patchValue({
        nombre: response.data.nombre,
        descripcion: response.data.descripcion,
        idRol: response.data.idRol,
      });
    });
  }

  initForm() {
    this.rolForm = this.fb.group({
      nombre: ['', Validators.required],
      descripcion: ['', Validators.required],
      estatus: [1],
    });
  }

  // ------------------------------------------------------------------
  //  Apoyo visual del formulario
  // ------------------------------------------------------------------
  invalido(n: string): boolean {
    const c = this.rolForm.get(n);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  val(n: string): any {
    return this.rolForm.get(n)?.value;
  }

  get pasos(): { texto: string; ok: boolean }[] {
    const lleno = (n: string) => String(this.val(n) ?? '').trim() !== '';
    return [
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
    if (this.rolForm.get('nombre')?.invalid) f.push({ etiqueta: 'Nombre Del Rol', seccion: 'Datos Del Rol', icono: 'label', selector: '#rolNombre' });
    if (this.rolForm.get('descripcion')?.invalid) f.push({ etiqueta: 'Descripción', seccion: 'Datos Del Rol', icono: 'notes', selector: '#rolDescripcion' });
    alertaCamposFaltantes(f, { mensaje: 'Para guardar el rol completa estos datos. Presiona uno para ir directo a él.' });
  }

  submit() {
    this.submitButton = 'Cargando...';
    this.loading = true;
    if (this.idRol) {
      this.actualizar();
    } else {
      this.agregar();
    }
  }

  agregar() {
    this.submitButton = 'Cargando...';
    this.loading = true;
    if (this.rolForm.invalid) {
      this.submitButton = 'Guardar';
      this.loading = false;
      this.rolForm.markAllAsTouched();
      this.mostrarFaltantes();
      return;
    }
    this.rolForm.removeControl('id');
    this.rolService.agregarRole(this.rolForm.value).subscribe(
      (response) => {
        this.submitButton = 'Guardar';
        this.loading = false;
        Swal.fire({
          title: '¡Operación Exitosa!',
          text: `Se agregó un nuevo rol de manera exitosa.`,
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
    if (this.rolForm.invalid) {
      this.submitButton = 'Guardar';
      this.loading = false;
      this.rolForm.markAllAsTouched();
      this.mostrarFaltantes();
      return;
    }
    this.rolService.actualizarRoles(this.idRol, this.rolForm.value).subscribe(
      (response) => {
        this.submitButton = 'Guardar';
        this.loading = false;
        Swal.fire({
          background: '#141a21',
          title: '¡Operación Exitosa!',
          text: `Los datos del rol se actualizaron correctamente.`,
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
    this.route.navigateByUrl('/roles');
  }
}
