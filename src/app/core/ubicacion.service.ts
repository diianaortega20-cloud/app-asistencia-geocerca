import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Geolocation, PermissionStatus, Position, PositionOptions } from '@capacitor/geolocation';
import { Coordenadas } from './models';

// ============================================================
//  Servicio de geolocalización (Capacitor Geolocation)
//  - Revisa y solicita permisos
//  - Obtiene la posición actual o la sigue en tiempo real
//  - Traduce los errores del plugin a mensajes en español
// ============================================================

export type TipoErrorUbicacion =
  | 'permiso-denegado'
  | 'gps-apagado'
  | 'tiempo-agotado'
  | 'no-soportado'
  | 'desconocido';

export class ErrorUbicacion extends Error {
  constructor(
    public readonly tipo: TipoErrorUbicacion,
    mensaje: string,
  ) {
    super(mensaje);
  }
}

const OPCIONES_GPS: PositionOptions = {
  enableHighAccuracy: true, // usar GPS real (más preciso)
  timeout: 15000,           // esperar máximo 15 s por una lectura
  maximumAge: 0,            // no usar lecturas viejas guardadas
};

const MENSAJES: Record<TipoErrorUbicacion, string> = {
  'permiso-denegado':
    'No diste permiso de ubicación. Sin él no podemos verificar que estés en el salón. ' +
    'Actívalo en Ajustes > Apps > Asistencia Geocerca > Permisos > Ubicación > "Permitir solo con la app en uso".',
  'gps-apagado':
    'La ubicación del teléfono está desactivada. Actívala desde el panel de accesos rápidos e intenta de nuevo.',
  'tiempo-agotado':
    'No se obtuvo señal GPS a tiempo. Acércate a una ventana o sal a un lugar abierto e intenta de nuevo.',
  'no-soportado': 'Este dispositivo o navegador no permite obtener la ubicación.',
  desconocido: 'No se pudo obtener tu ubicación. Intenta de nuevo.',
};

@Injectable({ providedIn: 'root' })
export class UbicacionService {
  private readonly esWeb = Capacitor.getPlatform() === 'web';

  /** Estado actual del permiso: 'granted' | 'denied' | 'prompt' | 'prompt-with-rationale' */
  async estadoPermiso(): Promise<PermissionStatus['location']> {
    try {
      const estado = await Geolocation.checkPermissions();
      return estado.location;
    } catch (error) {
      throw this.traducirError(error);
    }
  }

  /**
   * Se asegura de tener permiso. Si no lo hay, lo solicita al usuario.
   * Lanza ErrorUbicacion('permiso-denegado') si el usuario lo rechaza.
   */
  async asegurarPermiso(): Promise<void> {
    if (!('geolocation' in navigator) && this.esWeb) {
      throw new ErrorUbicacion('no-soportado', MENSAJES['no-soportado']);
    }

    const estado = await this.estadoPermiso();
    if (estado === 'granted') {
      return;
    }

    if (this.esWeb) {
      // En web no existe requestPermissions(): el navegador muestra
      // su propia ventana de permiso al pedir la ubicación por primera vez.
      return;
    }

    try {
      const nuevo = await Geolocation.requestPermissions({ permissions: ['location'] });
      if (nuevo.location !== 'granted') {
        throw new ErrorUbicacion('permiso-denegado', MENSAJES['permiso-denegado']);
      }
    } catch (error) {
      throw this.traducirError(error);
    }
  }

  /** Lectura única de la ubicación. */
  async posicionActual(): Promise<Coordenadas> {
    await this.asegurarPermiso();
    try {
      const posicion = await Geolocation.getCurrentPosition(OPCIONES_GPS);
      return this.convertir(posicion);
    } catch (error) {
      throw this.traducirError(error);
    }
  }

  /**
   * Sigue la ubicación en tiempo real. Devuelve el id para detenerlo después.
   * Cada nueva lectura llama a alRecibir(); los errores llaman a alFallar().
   */
  async seguir(
    alRecibir: (coords: Coordenadas) => void,
    alFallar: (error: ErrorUbicacion) => void,
  ): Promise<string> {
    await this.asegurarPermiso();
    return Geolocation.watchPosition(OPCIONES_GPS, (posicion, error) => {
      if (error) {
        alFallar(this.traducirError(error));
      } else if (posicion) {
        alRecibir(this.convertir(posicion));
      }
    });
  }

  async detener(idSeguimiento: string | null): Promise<void> {
    if (idSeguimiento) {
      await Geolocation.clearWatch({ id: idSeguimiento });
    }
  }

  /** Convierte la respuesta del plugin a nuestro tipo Coordenadas. */
  private convertir(posicion: Position): Coordenadas {
    return {
      latitud: posicion.coords.latitude,
      longitud: posicion.coords.longitude,
      precision: posicion.coords.accuracy,
      timestamp: posicion.timestamp,
    };
  }

  /**
   * Traduce los errores del plugin a un tipo conocido.
   * Códigos nativos (Android/iOS): https://capacitorjs.com/docs/apis/geolocation#errors
   * Códigos web (GeolocationPositionError): 1 = denegado, 2 = no disponible, 3 = tiempo agotado.
   */
  traducirError(error: unknown): ErrorUbicacion {
    if (error instanceof ErrorUbicacion) {
      return error;
    }

    const e = error as { code?: string | number; message?: string } | null;
    const codigo = e?.code;
    const mensaje = String(e?.message ?? '').toLowerCase();

    let tipo: TipoErrorUbicacion = 'desconocido';

    if (
      ['OS-PLUG-GLOC-0007', 'OS-PLUG-GLOC-0009', 'OS-PLUG-GLOC-0016', 'OS-PLUG-GLOC-0017'].includes(String(codigo)) ||
      mensaje.includes('disabled') ||
      mensaje.includes('not enabled') ||
      mensaje.includes('enable location')
    ) {
      tipo = 'gps-apagado';
    } else if (
      codigo === 'OS-PLUG-GLOC-0003' ||
      codigo === 'OS-PLUG-GLOC-0008' ||
      codigo === 1 ||
      mensaje.includes('denied') ||
      mensaje.includes('permission')
    ) {
      tipo = 'permiso-denegado';
    } else if (codigo === 'OS-PLUG-GLOC-0010' || codigo === 3 || mensaje.includes('timeout') || mensaje.includes('timed out')) {
      tipo = 'tiempo-agotado';
    } else if (mensaje.includes('not implemented') || mensaje.includes('not supported')) {
      tipo = 'no-soportado';
    }

    console.warn('[Ubicación] Error original:', error);
    return new ErrorUbicacion(tipo, MENSAJES[tipo]);
  }
}
