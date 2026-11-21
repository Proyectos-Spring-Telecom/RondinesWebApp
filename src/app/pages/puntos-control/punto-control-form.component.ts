import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { DxNumberBoxModule, DxTextAreaModule, DxTextBoxModule } from 'devextreme-angular';
import { PuntosControlService } from 'src/app/services/moduleService/sentinel-catalogos.service';
import { CampoFaltante, alertaCamposFaltantes } from 'src/app/shared/sentinel/st-faltantes';
import { Coordenadas, StMapPickerComponent } from 'src/app/shared/sentinel/st-map-picker.component';
import { stSwal } from 'src/app/shared/sentinel/st-swal';

/**
 * Alta / edición de un punto de control con el diseño de Operación:
 * identificación (nombre, zona, etiqueta NFC), ubicación en mapa con radio
 * de tolerancia, tiempos mínimo y máximo entre registros, e instrucciones.
 */
@Component({
  selector: 'app-punto-control-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule, DxTextBoxModule, DxNumberBoxModule, DxTextAreaModule, StMapPickerComponent],
  templateUrl: './punto-control-form.component.html',
})
export class PuntoControlFormComponent implements OnInit {
  form!: FormGroup;
  id: string | null = null;
  title = 'Agregar Punto De Control';
  guardando = false;
  cargando = false;
  mapaAbierto = false;

  readonly radios = [10, 25, 50, 100];

  constructor(
    private fb: FormBuilder,
    private api: PuntosControlService,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      nombre: ['', Validators.required],
      zona: ['', Validators.required],
      codigoNfc: ['', [Validators.required, Validators.pattern(/^[0-9A-Fa-f:\-]{4,40}$/)]],
      latitud: [null, [Validators.required, Validators.min(-90), Validators.max(90)]],
      longitud: [null, [Validators.required, Validators.min(-180), Validators.max(180)]],
      radioMetros: [25, [Validators.required, Validators.min(5), Validators.max(500)]],
      tiempoMinimoMin: [null, [Validators.min(0), Validators.max(1440)]],
      frecuenciaMin: [60, [Validators.required, Validators.min(5), Validators.max(1440)]],
      descripcion: [''],
      estatus: [1],
    });

    this.id = this.route.snapshot.paramMap.get('id');
    if (this.id == null) return;

    this.title = 'Editar Punto De Control';
    const fila = (history.state ?? {})['fila'];
    if (fila) this.form.patchValue(fila);
    this.cargando = !fila;
    this.api.obtener(this.id).subscribe({
      next: (det) => {
        if (det) this.form.patchValue(det);
        this.cargando = false;
      },
      error: () => {
        this.cargando = false;
        if (!fila) stSwal.fire({ icon: 'error', title: 'No Se Pudo Cargar El Punto', text: 'Intenta de nuevo en unos momentos.' });
      },
    });
  }

  // ------------------------------------------------------------ Apoyo
  invalido(n: string): boolean {
    const c = this.form.get(n);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  val(n: string): any {
    return this.form.get(n)?.value;
  }

  elegir(n: string, v: any): void {
    const c = this.form.get(n);
    c?.setValue(v);
    c?.markAsTouched();
  }

  aMayusculas(): void {
    const c = this.form.get('codigoNfc');
    const v = c?.value;
    if (typeof v === 'string' && v !== v.toUpperCase()) c!.setValue(v.toUpperCase(), { emitEvent: false });
  }

  get coords(): string | null {
    const la = this.val('latitud');
    const lo = this.val('longitud');
    return la != null && lo != null ? `${Number(la).toFixed(6)}, ${Number(lo).toFixed(6)}` : null;
  }

  get urlMapa(): string | null {
    return this.coords ? `https://www.google.com/maps?q=${this.val('latitud')},${this.val('longitud')}` : null;
  }

  confirmarUbicacion(c: Coordenadas): void {
    this.form.patchValue({ latitud: c.lat, longitud: c.lng });
    this.form.get('latitud')?.markAsTouched();
    this.mapaAbierto = false;
  }

  quitarUbicacion(): void {
    this.form.patchValue({ latitud: null, longitud: null });
  }

  get tiemposInvalidos(): boolean {
    const min = this.val('tiempoMinimoMin');
    const max = this.val('frecuenciaMin');
    return min != null && max != null && Number(min) >= Number(max);
  }

  get pasos(): { texto: string; ok: boolean }[] {
    const lleno = (n: string) => {
      const v = this.val(n);
      return v != null && String(v).trim() !== '';
    };
    return [
      { texto: 'Nombre Y Zona', ok: lleno('nombre') && lleno('zona') },
      { texto: 'Etiqueta NFC', ok: lleno('codigoNfc') && !this.form.get('codigoNfc')?.invalid },
      { texto: 'Ubicación GPS', ok: !!this.coords },
      { texto: 'Radio De Tolerancia', ok: lleno('radioMetros') },
      { texto: 'Tiempo Máximo', ok: lleno('frecuenciaMin') && !this.tiemposInvalidos },
    ];
  }

  get pasosListos(): number {
    return this.pasos.filter((p) => p.ok).length;
  }

  get avance(): number {
    return Math.round((this.pasosListos / this.pasos.length) * 100);
  }

  // ----------------------------------------------------------- Guardar
  guardar(): void {
    if (this.form.invalid || this.tiemposInvalidos) {
      this.form.markAllAsTouched();
      this.mostrarFaltantes();
      return;
    }
    this.guardando = true;
    const valor = { ...this.form.value, codigoNfc: String(this.val('codigoNfc')).toUpperCase() };
    const peticion = this.id != null ? this.api.actualizar(this.id, valor) : this.api.crear(valor);
    peticion.subscribe({
      next: () => {
        this.guardando = false;
        stSwal.fire({
          icon: 'success',
          title: this.id != null ? 'Cambios Guardados' : 'Punto De Control Registrado',
          text: 'El punto ya está disponible para asignarlo a los rondines.',
          timer: 1800,
          showConfirmButton: false,
        });
        this.regresar();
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

  private mostrarFaltantes(): void {
    const f: CampoFaltante[] = [];
    const inv = (n: string) => this.form.get(n)?.invalid;
    if (inv('nombre')) f.push({ etiqueta: 'Nombre Del Punto', seccion: 'Identificación', icono: 'pin_drop', selector: '#pcNombre' });
    if (inv('zona')) f.push({ etiqueta: 'Zona', seccion: 'Identificación', icono: 'map', selector: '#pcZona' });
    if (inv('codigoNfc'))
      f.push({
        etiqueta: this.val('codigoNfc') ? 'Etiqueta NFC Con Formato Inválido' : 'Etiqueta NFC / RFID',
        seccion: 'Identificación',
        icono: 'nfc',
        selector: '#pcNfc',
      });
    if (inv('latitud') || inv('longitud')) f.push({ etiqueta: 'Ubicación En Mapa', seccion: 'Ubicación', icono: 'location_on', selector: '.rf-locbox' });
    if (inv('radioMetros')) f.push({ etiqueta: 'Radio De Tolerancia', seccion: 'Ubicación', icono: 'radar', selector: '#pcRadio' });
    if (inv('frecuenciaMin') || this.tiemposInvalidos)
      f.push({
        etiqueta: this.tiemposInvalidos ? 'Tiempo Máximo Menor Que El Mínimo' : 'Tiempo Máximo Sin Registro',
        seccion: 'Tiempos',
        icono: 'timer',
        selector: '#pcFrecuencia',
      });
    alertaCamposFaltantes(f, { mensaje: 'Para guardar el punto completa estos datos. Presiona uno para ir directo a él.' });
  }

  regresar(): void {
    this.router.navigate([this.id != null ? '../..' : '..'], { relativeTo: this.route });
  }
}
