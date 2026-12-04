import { Component } from '@angular/core';
import { Routes } from '@angular/router';
import { map } from 'rxjs';
import {
  CatalogoConfig,
  StCatalogoComponent,
  catalogoRoutes,
} from 'src/app/shared/sentinel/st-catalogo.component';
import {
  PersonalService,
  TurnosService,
} from 'src/app/services/moduleService/sentinel-catalogos.service';
import { UsuariosService } from 'src/app/services/moduleService/usuario.service';

/**
 * Gestión del personal de seguridad: cada elemento se une a un usuario del
 * sistema y queda vinculado a su C.U.I.P., datos de empleo (CURP, RFC, número
 * de empleado, sucursal), turno, zona y dispositivo (smartwatch).
 */
@Component({
  selector: 'app-personal',
  standalone: true,
  imports: [StCatalogoComponent],
  template: `<st-catalogo [config]="config"></st-catalogo>`,
})
export class PersonalComponent {
  config: CatalogoConfig;

  constructor(api: PersonalService, turnos: TurnosService, usuarios: UsuariosService) {
    // Usuario del sistema → opción del select (con sus datos para llenar el formulario)
    const pick = (u: any, ...k: string[]) => {
      for (const x of k) if (u?.[x] != null && String(u[x]).trim() !== '') return String(u[x]).trim();
      return '';
    };
    const aOpcion = (u: any) => {
      const nombre = pick(u, 'nombre', 'Nombre');
      const apP = pick(u, 'apellidoPaterno', 'ApellidoPaterno');
      const apM = pick(u, 'apellidoMaterno', 'ApellidoMaterno');
      const correo = pick(u, 'userName', 'UserName', 'correo');
      const completo = [nombre, apP, apM].filter(Boolean).join(' ') || pick(u, 'NombreCompleto', 'nombreCompleto');
      return {
        valor: Number(u?.id ?? u?.Id),
        texto: correo ? `${completo} · ${correo}` : completo,
        dato: { nombre, apellidoPaterno: apP, apellidoMaterno: apM, correo, telefono: pick(u, 'telefono', 'Telefono') },
      };
    };

    const tonoEstado = (v: string) =>
      /activo|servicio/i.test(v ?? '') ? 'ok' : /descanso|vacac/i.test(v ?? '') ? 'warn' : /baja/i.test(v ?? '') ? 'danger' : 'muted';

    this.config = {
      titulo: 'Personal De Seguridad',
      singular: 'Guardia',
      descripcion: 'Plantilla de guardias con su C.U.I.P., turno, zona asignada y dispositivo.',
      icono: 'shield-half',
      hub: 'Gestión',
      color: '#f472b6',
      api,
      kpis: (f) => [
        { etiqueta: 'Elementos', valor: f.length, icono: 'users', color: '#f472b6' },
        { etiqueta: 'En Servicio', valor: f.filter((x) => /activo|servicio/i.test(x.estado ?? '')).length, icono: 'shield-check', color: '#10d9a0' },
        { etiqueta: 'Con Smartwatch', valor: f.filter((x) => !!x.dispositivo).length, icono: 'device-watch', color: 'var(--st-brand)' },
        { etiqueta: 'Sin C.U.I.P.', valor: f.filter((x) => !x.cuip).length, icono: 'id-off', color: '#ff5d73' },
      ],
      columnas: [
        {
          campo: 'nombreCompleto',
          titulo: 'Guardia',
          tipo: 'avatar',
          calcular: (g) => [g.nombre, g.apellidoPaterno, g.apellidoMaterno].filter(Boolean).join(' '),
        },
        { campo: 'cuip', titulo: 'C.U.I.P.' },
        { campo: 'numeroEmpleado', titulo: 'No. Empleado', ocultarEnMovil: true },
        { campo: 'turno', titulo: 'Turno', tipo: 'chip', tono: () => 'brand', ocultarEnMovil: true },
        { campo: 'zona', titulo: 'Zona', ocultarEnMovil: true },
        { campo: 'telefono', titulo: 'Teléfono', ocultarEnMovil: true },
        { campo: 'dispositivo', titulo: 'Dispositivo', ocultarEnMovil: true },
        { campo: 'estado', titulo: 'Situación', tipo: 'chip', tono: (v) => tonoEstado(v) as any },
        { campo: 'estatus', titulo: 'Estatus', tipo: 'estatus', ocultarEnMovil: true },
      ],
      campos: [
        {
          campo: 'idUsuario',
          etiqueta: 'Usuario Del Sistema',
          tipo: 'select',
          icono: 'user-check',
          requerido: true,
          ancho: 'full',
          placeholder: 'Selecciona El Usuario',
          ayuda: 'El guardia se une a su usuario: sus datos se llenan solos y la baja también le quita el acceso.',
          opciones: () =>
            usuarios.obtenerUsuarios().pipe(
              map((r: any) => (Array.isArray(r) ? r : r?.data ?? []).filter((u: any) => Number(u?.estatus ?? u?.Estatus ?? 1) === 1).map(aOpcion)),
            ),
          alCambiar: (op, form) => {
            if (!op?.dato) return;
            const d = op.dato;
            const llenar: Record<string, any> = {};
            for (const k of ['nombre', 'apellidoPaterno', 'apellidoMaterno', 'correo', 'telefono']) {
              if (d[k] && form.get(k)) llenar[k] = d[k];
            }
            form.patchValue(llenar);
          },
        },
        { campo: 'nombre', etiqueta: 'Nombre(s)', tipo: 'text', icono: 'user', requerido: true, ancho: 'full' },
        { campo: 'apellidoPaterno', etiqueta: 'Apellido Paterno', tipo: 'text', requerido: true },
        { campo: 'apellidoMaterno', etiqueta: 'Apellido Materno', tipo: 'text' },
        {
          campo: 'cuip',
          etiqueta: 'C.U.I.P.',
          tipo: 'text',
          icono: 'id',
          requerido: true,
          mayusculas: true,
          patron: '^[A-Z0-9]{10,20}$',
          patronMsg: 'La C.U.I.P. debe tener de 10 a 20 caracteres alfanuméricos.',
          ancho: 'full',
          ayuda: 'Clave Única de Identificación del Personal de Seguridad Privada.',
        },
        { campo: 'telefono', etiqueta: 'Teléfono', tipo: 'tel', icono: 'phone', patron: '^[0-9]{10}$', patronMsg: '10 dígitos sin espacios.' },
        { campo: 'correo', etiqueta: 'Correo', tipo: 'email', icono: 'mail' },
        {
          campo: 'curp',
          etiqueta: 'CURP',
          tipo: 'text',
          icono: 'fingerprint',
          mayusculas: true,
          patron: '^[A-Za-z]{4}[0-9]{6}[HMhm][A-Za-z]{5}[A-Za-z0-9][0-9]$',
          patronMsg: 'La CURP debe tener 18 caracteres con formato válido.',
        },
        {
          campo: 'rfc',
          etiqueta: 'RFC',
          tipo: 'text',
          icono: 'receipt',
          mayusculas: true,
          patron: '^[A-Za-zÑñ&]{3,4}[0-9]{6}[A-Za-z0-9]{3}$',
          patronMsg: 'El RFC debe tener 12 o 13 caracteres con formato válido.',
        },
        { campo: 'numeroEmpleado', etiqueta: 'No. De Empleado', tipo: 'text', icono: 'hash' },
        { campo: 'sucursal', etiqueta: 'Sucursal', tipo: 'text', icono: 'building-store' },
        { campo: 'direccion', etiqueta: 'Dirección', tipo: 'text', icono: 'home', ancho: 'full' },
        {
          campo: 'idTurno',
          etiqueta: 'Turno',
          tipo: 'select',
          icono: 'clock-hour-8',
          requerido: true,
          opciones: () =>
            turnos.listar().pipe(
              map((t) => t.filter((x) => Number(x.estatus ?? 1) === 1).map((x) => ({ valor: x.id, texto: `${x.nombre} (${x.horaInicio}–${x.horaFin})` }))),
            ),
        },
        { campo: 'zona', etiqueta: 'Zona Asignada', tipo: 'text', icono: 'map-2' },
        { campo: 'dispositivo', etiqueta: 'Smartwatch / IMEI', tipo: 'text', icono: 'device-watch', ayuda: 'Identificador del reloj para recibir ubicación, NFC y SOS.' },
        {
          campo: 'estado',
          etiqueta: 'Situación',
          tipo: 'select',
          icono: 'flag',
          requerido: true,
          defecto: 'Activo',
          opciones: [
            { valor: 'Activo', texto: 'Activo' },
            { valor: 'Descanso', texto: 'Descanso' },
            { valor: 'Vacaciones', texto: 'Vacaciones' },
            { valor: 'Baja', texto: 'Baja' },
          ],
        },
      ],
    };
  }
}

export const PersonalRoutes: Routes = catalogoRoutes(PersonalComponent);
