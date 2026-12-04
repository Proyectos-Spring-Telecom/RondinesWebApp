import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { routeAnimation } from 'src/app/pipe/module-open.animation';
import { ModulosService } from 'src/app/services/moduleService/modulos.service';
import Swal from 'sweetalert2';
import { CampoFaltante, alertaCamposFaltantes } from 'src/app/shared/sentinel/st-faltantes';

@Component({
  selector: 'app-agregar-modulo',
  templateUrl: './agregar-modulo.component.html',
  styleUrl: './agregar-modulo.component.scss',
  standalone: false,
  animations: [routeAnimation],
})
export class AgregarModuloComponent implements OnInit {
public submitButton: string = 'Guardar';
  public loading: boolean = false;
  public moduloForm: FormGroup;
  public idModulo: number;
  public title = 'Agregar Módulo';
  public listaClientes: any[] = [];
  selectedFileName: string = '';
  previewUrl: string | ArrayBuffer | null = null;

  constructor(
    private fb: FormBuilder,
    private moduService: ModulosService,
    private activatedRouted: ActivatedRoute,
    private route: Router
  ) { }

  ngOnInit(): void {
    // this.obtenerClientes()
    this.initForm();
    this.activatedRouted.params.subscribe(
      (params) => {
        this.idModulo = params['idModulo'];
        if (this.idModulo) {
          this.title = 'Actualizar Módulo';
          this.obtenerModulo();
        }
      }
    )
  }

  obtenerModulo() {
    this.moduService.obtenerModulo(this.idModulo).subscribe(
      (response: any) => {
        this.moduloForm.patchValue({
          nombre: response.data.nombre,
          descripcion: response.data.descripcion,
          idModulo: response.data.idModulo,
        });
      }
    );
  }

  initForm() {
    this.moduloForm = this.fb.group({
      nombre: ['', Validators.required],
      descripcion: ['', Validators.required],
    });
  }

  // ------------------------------------------------------------------
  //  Apoyo visual del formulario
  // ------------------------------------------------------------------
  invalido(n: string): boolean {
    const c = this.moduloForm.get(n);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  val(n: string): any {
    return this.moduloForm.get(n)?.value;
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
    if (this.moduloForm.get('nombre')?.invalid) f.push({ etiqueta: 'Nombre Del Módulo', seccion: 'Datos Del Módulo', icono: 'apps', selector: '#modNombre' });
    if (this.moduloForm.get('descripcion')?.invalid) f.push({ etiqueta: 'Descripción', seccion: 'Datos Del Módulo', icono: 'notes', selector: '#modDescripcion' });
    alertaCamposFaltantes(f, { mensaje: 'Para guardar el módulo completa estos datos. Presiona uno para ir directo a él.' });
  }

  submit() {
    this.submitButton = 'Cargando...';
    this.loading = true;
    if (this.idModulo) {
      this.actualizar();
    } else {
      this.agregar();
    }
  }

  agregar() {
    this.submitButton = 'Cargando...';
    this.loading = true;
    if (this.moduloForm.invalid) {
      this.submitButton = 'Guardar';
      this.loading = false;
      this.moduloForm.markAllAsTouched();
      this.mostrarFaltantes();
      return;
    }
    this.moduloForm.removeControl('id');
    this.moduService.agregarModulo(this.moduloForm.value).subscribe(
      (response: any) => {
        this.submitButton = 'Guardar';
        this.loading = false;
        Swal.fire({
          background: '#141a21',
        color: '#ffffff',
          title: '¡Operación Exitosa!',
          text: `Se agregó un nuevo módulo de manera exitosa.`,
          icon: 'success',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'Confirmar',
        });
        this.regresar();
      },
      (error: any) => {
        this.submitButton = 'Guardar';
        this.loading = false;
        Swal.fire({
          background: '#141a21',
        color: '#ffffff',
          title: '¡Ops!',
          text: `Ocurrió un error al agregar el módulo.`,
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
    if (this.moduloForm.invalid) {
      this.submitButton = 'Guardar';
      this.loading = false;
      this.moduloForm.markAllAsTouched();
      this.mostrarFaltantes();
      return;
    }
    this.moduService.actualizarModulo(this.idModulo, this.moduloForm.value).subscribe(
      (response: any) => {
        this.submitButton = 'Actualizar';
        this.loading = false;
        Swal.fire({
          background: '#141a21',
        color: '#ffffff',
          title: '¡Operación Exitosa!',
          text: `Los datos del módulo se actualizaron correctamente.`,
          icon: 'success',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'Confirmar',
        });
        this.regresar();
      },
      (error: any) => {
        this.submitButton = 'Actualizar';
        this.loading = false;
        Swal.fire({
          background: '#141a21',
        color: '#ffffff',
          title: '¡Ops!',
          text: `Ocurrió un error al actualizar el módulo.`,
          icon: 'error',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'Confirmar',
        });
      }
    );
  }

  regresar() {
    this.route.navigateByUrl('/modulos');
  }
}
