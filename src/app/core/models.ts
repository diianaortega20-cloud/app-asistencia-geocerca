// ============================================================
//  Interfaces (tipos) que usa la app. Coinciden con el JSON de la API.
// ============================================================

export type Rol = 'alumno' | 'profesor';

export interface Usuario {
  id: number;
  matricula: string;
  nombre: string;
  rol: Rol;
}

export interface Salon {
  id: number;
  nombre: string;
  latitud: number;
  longitud: number;
  radio_metros: number;
}

export interface Asistencia {
  id: number;
  fecha: string;
  registrado_en: string;
  salon: string;
  alumno: string;
  matricula: string;
  distancia_metros: number;
  precision_metros: number | null;
}

/** Ubicación del dispositivo ya simplificada */
export interface Coordenadas {
  latitud: number;
  longitud: number;
  /** Margen de error del GPS en metros (entre más bajo, mejor) */
  precision: number;
  /** Momento en que se tomó la lectura (milisegundos) */
  timestamp: number;
}

/** Respuestas de la API */
export interface RespuestaLogin {
  ok: boolean;
  token: string;
  usuario: Usuario;
}

export interface RespuestaMensaje {
  ok: boolean;
  mensaje: string;
  distancia_metros?: number;
  radio_metros?: number;
}
