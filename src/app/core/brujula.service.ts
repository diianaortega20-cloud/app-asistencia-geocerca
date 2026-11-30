import { Injectable, signal } from '@angular/core';
import { normalizarGrados } from './geo.util';

// ============================================================
//  Servicio de BRÚJULA / ORIENTACIÓN (Web API DeviceOrientationEvent)
//
//  El celular combina el magnetómetro (campo magnético de la Tierra),
//  el acelerómetro y el giroscopio, y el navegador entrega 3 ángulos:
//
//    alpha (0–360°)   giro sobre el eje Z (como las manecillas, viéndolo desde arriba)
//    beta  (-180–180°) inclinación adelante/atrás (eje X)
//    gamma (-90–90°)   inclinación izquierda/derecha (eje Y)
//
//  Rumbo del celular (hacia dónde apunta la parte de arriba):
//      rumbo = 360 - alpha        (Android / Chrome, evento absoluto)
//      rumbo = webkitCompassHeading (iPhone / Safari)
//
//  ¿Por qué no @capacitor/motion? Ese plugin escucha el evento
//  "deviceorientation" RELATIVO (alpha empieza en 0 donde estés mirando),
//  que no sirve para saber dónde está el norte. Para una brújula se necesita
//  "deviceorientationabsolute", así que usamos la Web API directamente.
// ============================================================

export type FuenteOrientacion = 'absoluta' | 'ios' | 'relativa' | 'ninguna';

/** En iPhone el evento trae datos extra que no están en los tipos de TypeScript. */
interface EventoOrientacionIOS extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
  webkitCompassAccuracy?: number;
}

/** En iOS 13+ hay que pedir permiso; en Android no existe este método. */
type ConstructorConPermiso = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

/** Suavizado: 0 = no se mueve, 1 = sin suavizar (tiembla). */
const SUAVIZADO = 0.25;

/** Si en este tiempo no llega ningún dato, el dispositivo no tiene sensor. */
const ESPERA_SENSOR_MS = 3000;

@Injectable({ providedIn: 'root' })
export class BrujulaService {
  readonly activa = signal(false);
  readonly alpha = signal<number | null>(null);
  readonly beta = signal<number | null>(null);
  readonly gamma = signal<number | null>(null);
  /** Hacia dónde apunta la parte de arriba del celular (0° = Norte). */
  readonly rumbo = signal<number | null>(null);
  readonly fuente = signal<FuenteOrientacion>('ninguna');
  readonly totalEventos = signal(0);
  readonly error = signal<string | null>(null);

  private recibioAbsoluto = false;
  private temporizador: ReturnType<typeof setTimeout> | null = null;

  // Guardamos las funciones para poder quitarlas con removeEventListener
  private readonly alEventoAbsoluto = (e: Event) => this.procesar(e as DeviceOrientationEvent, true);
  private readonly alEventoNormal = (e: Event) => this.procesar(e as DeviceOrientationEvent, false);

  /** true si el navegador necesita permiso explícito (iPhone). */
  get requierePermiso(): boolean {
    return (
      typeof DeviceOrientationEvent !== 'undefined' &&
      typeof (DeviceOrientationEvent as ConstructorConPermiso).requestPermission === 'function'
    );
  }

  /**
   * Empieza a escuchar el sensor.
   * En iPhone DEBE llamarse desde un toque del usuario (botón), por la regla de permisos de iOS.
   */
  async iniciar(): Promise<void> {
    if (this.activa()) return;
    this.error.set(null);

    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      this.error.set('Este dispositivo no tiene sensor de orientación.');
      return;
    }

    if (this.requierePermiso) {
      try {
        const respuesta = await (DeviceOrientationEvent as ConstructorConPermiso).requestPermission!();
        if (respuesta !== 'granted') {
          this.error.set('No diste permiso para usar el sensor de orientación.');
          return;
        }
      } catch {
        this.error.set('No se pudo pedir permiso para el sensor de orientación.');
        return;
      }
    }

    this.recibioAbsoluto = false;
    this.totalEventos.set(0);
    window.addEventListener('deviceorientationabsolute', this.alEventoAbsoluto);
    window.addEventListener('deviceorientation', this.alEventoNormal);
    this.activa.set(true);

    // Si no llegan datos en 3 s: laptop o celular sin brújula
    this.temporizador = setTimeout(() => {
      if (this.totalEventos() === 0) {
        this.error.set(
          'No llegan datos del sensor. Este dispositivo no tiene brújula. ' +
          'En la laptop puedes simularlo: F12 → ⋮ → More tools → Sensors → Orientation.',
        );
      }
    }, ESPERA_SENSOR_MS);
  }

  detener(): void {
    window.removeEventListener('deviceorientationabsolute', this.alEventoAbsoluto);
    window.removeEventListener('deviceorientation', this.alEventoNormal);
    if (this.temporizador) clearTimeout(this.temporizador);
    this.temporizador = null;
    this.activa.set(false);
  }

  private procesar(e: DeviceOrientationEvent, esAbsoluto: boolean): void {
    if (e.alpha === null && (e as EventoOrientacionIOS).webkitCompassHeading === undefined) {
      return; // evento vacío (pasa en computadoras sin sensor)
    }

    // Si ya llegan eventos absolutos, ignoramos los relativos para no mezclarlos
    if (esAbsoluto) {
      this.recibioAbsoluto = true;
    } else if (this.recibioAbsoluto) {
      return;
    }

    this.totalEventos.update((n) => n + 1);
    this.error.set(null);
    this.alpha.set(e.alpha);
    this.beta.set(e.beta);
    this.gamma.set(e.gamma);

    const ios = (e as EventoOrientacionIOS).webkitCompassHeading;
    let nuevoRumbo: number;

    if (typeof ios === 'number') {
      nuevoRumbo = ios;            // iPhone ya lo da calculado
      this.fuente.set('ios');
    } else {
      nuevoRumbo = normalizarGrados(360 - (e.alpha ?? 0));
      this.fuente.set(esAbsoluto || e.absolute ? 'absoluta' : 'relativa');
    }

    this.rumbo.set(this.suavizar(this.rumbo(), nuevoRumbo));
  }

  /**
   * Promedio entre la lectura anterior y la nueva para que la flecha no tiemble.
   * Se hace con seno/coseno para que 359° y 1° den 0° (y no 180°).
   */
  private suavizar(anterior: number | null, nuevo: number): number {
    if (anterior === null) return nuevo;
    const aRad = (g: number) => (g * Math.PI) / 180;
    const x = (1 - SUAVIZADO) * Math.cos(aRad(anterior)) + SUAVIZADO * Math.cos(aRad(nuevo));
    const y = (1 - SUAVIZADO) * Math.sin(aRad(anterior)) + SUAVIZADO * Math.sin(aRad(nuevo));
    return normalizarGrados((Math.atan2(y, x) * 180) / Math.PI);
  }
}
