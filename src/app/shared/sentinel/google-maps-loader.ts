import { environment } from 'src/environments/environment';

let cargando: Promise<any> | null = null;

/**
 * Carga el SDK de Google Maps una sola vez y devuelve `google.maps`.
 * La clave se toma de `environment.googleMapsApiKey`.
 */
export function cargarGoogleMaps(): Promise<any> {
  const w = window as any;
  if (w.google?.maps?.Map) return Promise.resolve(w.google.maps);
  if (cargando) return cargando;

  const key = (environment as any).googleMapsApiKey;
  if (!key) return Promise.reject(new Error('Falta googleMapsApiKey en environment.'));

  cargando = new Promise((resolve, reject) => {
    // Reutiliza el script si otra pantalla ya lo insertó
    const existente = document.querySelector<HTMLScriptElement>('script[src*="maps.googleapis.com/maps/api/js"]');
    const listo = () => (w.google?.maps?.Map ? resolve(w.google.maps) : reject(new Error('Google Maps no disponible')));
    if (existente) {
      existente.addEventListener('load', listo);
      existente.addEventListener('error', () => reject(new Error('No se pudo cargar Google Maps')));
      if (w.google?.maps?.Map) listo();
      return;
    }
    const s = document.createElement('script');
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&language=es&region=MX`;
    s.async = true;
    s.defer = true;
    s.onload = listo;
    s.onerror = () => {
      cargando = null;
      reject(new Error('No se pudo cargar Google Maps'));
    };
    document.head.appendChild(s);
  });
  return cargando;
}

/** Estilo de mapa oscuro acorde al tema Sentinel. */
export const ESTILO_MAPA_OSCURO = [
  { elementType: 'geometry', stylers: [{ color: '#1c252e' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8b95b8' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#141a21' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#212a44' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#2c3946' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#2c3760' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0a1f3a' }] },
  { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#151c30' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#0f2a2a' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'administrative', elementType: 'geometry.stroke', stylers: [{ color: '#2e3a5e' }] },
];

export const ESTILO_MAPA_CLARO = [
  { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#cfe8ff' }] },
  { featureType: 'landscape', elementType: 'geometry', stylers: [{ color: '#f3f5fc' }] },
];
