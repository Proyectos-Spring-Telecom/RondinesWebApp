import {
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  NgZone,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import {
  ESTILO_MAPA_CLARO,
  ESTILO_MAPA_OSCURO,
  cargarGoogleMaps,
} from './google-maps-loader';

export interface Coordenadas {
  lat: number;
  lng: number;
}

/** Centro por defecto: Cuernavaca, Mor. */
const CENTRO_DEFECTO: Coordenadas = { lat: 18.9218, lng: -99.2341 };

/**
 * Modal para elegir coordenadas en un mapa de Google.
 * - Clic en el mapa coloca el pin; el pin se puede arrastrar.
 * - "Usar Mi Ubicación" toma la posición del dispositivo.
 * - Búsqueda por dirección (si la clave tiene Geocoding habilitado).
 */
@Component({
  selector: 'st-map-picker',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './st-map-picker.component.html',
  styleUrl: './st-map-picker.component.scss',
  encapsulation: ViewEncapsulation.None,
})
export class StMapPickerComponent implements OnChanges, OnDestroy {
  @Input() abierto = false;
  @Input() titulo = 'Seleccionar Ubicación';
  @Input() subtitulo = '';
  @Input() lat: number | null = null;
  @Input() lng: number | null = null;

  @Output() confirmar = new EventEmitter<Coordenadas>();
  @Output() cerrar = new EventEmitter<void>();

  @ViewChild('mapa') mapaRef?: ElementRef<HTMLDivElement>;

  seleccion: Coordenadas | null = null;
  cargandoMapa = false;
  errorMapa = '';
  ubicando = false;
  busqueda = '';
  buscando = false;
  mensajeBusqueda = '';

  private gmaps: any;
  private mapa: any;
  private pin: any;

  constructor(private zone: NgZone) {}

  ngOnChanges(ch: SimpleChanges): void {
    if (ch['abierto'] && this.abierto) {
      this.seleccion = this.lat != null && this.lng != null ? { lat: +this.lat, lng: +this.lng } : null;
      this.busqueda = '';
      this.mensajeBusqueda = '';
      // el contenedor se crea de nuevo en cada apertura
      this.mapa = null;
      this.pin = null;
      // esperar a que el contenedor del mapa exista en el DOM
      setTimeout(() => this.iniciarMapa());
    }
  }

  ngOnDestroy(): void {
    this.mapa = null;
    this.pin = null;
  }

  @HostListener('document:keydown.escape')
  esc(): void {
    if (this.abierto) this.cancelar();
  }

  private async iniciarMapa(): Promise<void> {
    if (!this.mapaRef) return;
    this.cargandoMapa = true;
    this.errorMapa = '';
    try {
      this.gmaps = await cargarGoogleMaps();
    } catch {
      this.cargandoMapa = false;
      this.errorMapa = 'No fue posible cargar Google Maps. Revisa tu conexión o la clave del mapa.';
      return;
    }

    const oscuro = document.documentElement.classList.contains('dark-theme');
    const centro = this.seleccion ?? CENTRO_DEFECTO;

    this.mapa = new this.gmaps.Map(this.mapaRef.nativeElement, {
      center: centro,
      zoom: this.seleccion ? 18 : 14,
      styles: oscuro ? ESTILO_MAPA_OSCURO : ESTILO_MAPA_CLARO,
      disableDefaultUI: true,
      zoomControl: true,
      mapTypeControl: true,
      mapTypeControlOptions: { position: this.gmaps.ControlPosition.TOP_RIGHT },
      fullscreenControl: true,
      gestureHandling: 'greedy',
      clickableIcons: false,
    });

    this.mapa.addListener('click', (e: any) =>
      this.zone.run(() => this.colocar({ lat: e.latLng.lat(), lng: e.latLng.lng() }, false)),
    );

    if (this.seleccion) this.colocar(this.seleccion, false);
    this.cargandoMapa = false;
  }

  /** Coloca (o mueve) el pin. */
  private colocar(c: Coordenadas, centrar = true): void {
    this.seleccion = { lat: +c.lat.toFixed(6), lng: +c.lng.toFixed(6) };
    if (!this.mapa) return;
    if (!this.pin) {
      this.pin = new this.gmaps.Marker({
        map: this.mapa,
        position: this.seleccion,
        draggable: true,
        animation: this.gmaps.Animation.DROP,
        icon: {
          path: 'M12 2C7.6 2 4 5.6 4 10c0 5.6 7 11.4 7.3 11.6.4.3 1 .3 1.4 0C13 21.4 20 15.6 20 10c0-4.4-3.6-8-8-8zm0 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6z',
          fillColor: '#b3264f',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 2,
          scale: 2,
          anchor: new this.gmaps.Point(12, 22),
        },
      });
      this.pin.addListener('dragend', (e: any) =>
        this.zone.run(() => (this.seleccion = { lat: +e.latLng.lat().toFixed(6), lng: +e.latLng.lng().toFixed(6) })),
      );
    } else {
      this.pin.setPosition(this.seleccion);
    }
    if (centrar) {
      this.mapa.panTo(this.seleccion);
      if (this.mapa.getZoom() < 17) this.mapa.setZoom(18);
    }
  }

  usarMiUbicacion(): void {
    if (!navigator.geolocation) {
      this.mensajeBusqueda = 'Este navegador no permite obtener la ubicación.';
      return;
    }
    this.ubicando = true;
    this.mensajeBusqueda = '';
    navigator.geolocation.getCurrentPosition(
      (p) =>
        this.zone.run(() => {
          this.ubicando = false;
          this.colocar({ lat: p.coords.latitude, lng: p.coords.longitude });
        }),
      () =>
        this.zone.run(() => {
          this.ubicando = false;
          this.mensajeBusqueda = 'No se pudo obtener tu ubicación. Permite el acceso o marca el punto en el mapa.';
        }),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  buscar(): void {
    const q = this.busqueda.trim();
    if (!q || !this.gmaps) return;

    // Coordenadas escritas a mano: "18.92, -99.23"
    const m = q.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
    if (m) {
      const lat = +m[1];
      const lng = +m[2];
      if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
        this.colocar({ lat, lng });
        this.mensajeBusqueda = '';
        return;
      }
    }

    this.buscando = true;
    this.mensajeBusqueda = '';
    new this.gmaps.Geocoder().geocode({ address: q, region: 'mx' }, (res: any[], estado: string) =>
      this.zone.run(() => {
        this.buscando = false;
        if (estado === 'OK' && res?.length) {
          const loc = res[0].geometry.location;
          this.colocar({ lat: loc.lat(), lng: loc.lng() });
        } else {
          this.mensajeBusqueda =
            estado === 'ZERO_RESULTS'
              ? 'No se encontró esa dirección. Prueba con otra o marca el punto en el mapa.'
              : 'La búsqueda no está disponible. Marca el punto directamente en el mapa.';
        }
      }),
    );
  }

  aceptar(): void {
    if (!this.seleccion) return;
    this.confirmar.emit(this.seleccion);
  }

  cancelar(): void {
    this.cerrar.emit();
  }
}
