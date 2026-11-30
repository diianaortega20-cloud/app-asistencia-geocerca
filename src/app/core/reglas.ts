// ============================================================
//  MOTOR DE REGLAS POR CONTEXTO
//
//  Todas las decisiones de la pantalla de asistencia están aquí,
//  en una sola función pura: recibe el CONTEXTO y devuelve una DECISIÓN.
//  (Sin Angular, sin servidor: por eso se puede probar fácilmente.)
//
//  Variables de contexto:
//    1. Zona         -> ¿estoy dentro de la geocerca del salón? (GPS)
//    2. Conexión     -> ¿hay internet? ¿WiFi o datos? (@capacitor/network)
//    3. Precisión    -> margen de error del GPS en metros
//
//  Reglas (se evalúan en este orden; gana la primera que se cumple):
//    R4  GPS impreciso      -> bloquear y pedir salir al exterior
//    R3  Fuera de la zona   -> modo navegación (brújula), sin registro
//    R2  Dentro + sin red   -> guardar asistencia pendiente en el celular
//    R1  Dentro + con red   -> registrar en línea
// ============================================================

export type TipoConexion = 'wifi' | 'cellular' | 'none' | 'unknown';

export interface Contexto {
  /** true = dentro, false = fuera, null = todavía no hay lectura GPS */
  dentroZona: boolean | null;
  conectado: boolean;
  tipoConexion: TipoConexion;
  /** Margen de error del GPS en metros (null = sin lectura) */
  precisionMetros: number | null;
  esProfesor: boolean;
  /** Ya registró hoy (en línea) o ya tiene una asistencia pendiente de envío */
  yaRegistrada: boolean;
  /** Tiene una asistencia guardada sin conexión que aún no se envía */
  tienePendiente: boolean;
}

export type IdRegla = 'R1' | 'R2' | 'R3' | 'R4' | 'ESPERA' | 'PROFESOR' | 'LISTO';

export type Accion = 'registrar-en-linea' | 'guardar-pendiente' | 'ninguna';

export interface Decision {
  regla: IdRegla;
  nombre: string;
  mensaje: string;
  accion: Accion;
  botonHabilitado: boolean;
  textoBoton: string;
  /** Color de Ionic para la interfaz */
  color: 'success' | 'warning' | 'danger' | 'medium' | 'primary' | 'tertiary';
  /** Mostrar la brújula como ayuda principal */
  mostrarNavegacion: boolean;
}

/** Si el GPS tiene un margen de error mayor a esto, la lectura no es confiable. */
export const PRECISION_MAXIMA_METROS = 150;

/** Descripción de las reglas (para el panel y la documentación). */
export const CATALOGO_REGLAS: { id: IdRegla; nombre: string; condicion: string; accion: string }[] = [
  { id: 'R1', nombre: 'Registro en línea', condicion: 'Dentro de la zona Y con conexión Y GPS preciso', accion: 'Habilita el botón y envía al servidor' },
  { id: 'R2', nombre: 'Modo sin conexión', condicion: 'Dentro de la zona Y sin conexión', accion: 'Guarda la asistencia en el celular y la envía al volver el internet' },
  { id: 'R3', nombre: 'Modo navegación', condicion: 'Fuera de la zona', accion: 'Bloquea el registro y guía con la brújula' },
  { id: 'R4', nombre: 'GPS impreciso', condicion: `Precisión peor que ±${PRECISION_MAXIMA_METROS} m`, accion: 'Bloquea el registro y pide salir a un lugar abierto' },
];

export function evaluarReglas(ctx: Contexto): Decision {
  // --- Casos previos (no son reglas de contexto, solo estados de la pantalla) ---
  if (ctx.esProfesor) {
    return decision('PROFESOR', 'Vista de profesor', 'Solo los alumnos registran asistencia.', 'ninguna', false,
      'Solo para alumnos', 'medium', ctx.dentroZona === false);
  }

  if (ctx.tienePendiente) {
    return decision('LISTO', 'Pendiente de envío',
      ctx.conectado
        ? 'Enviando la asistencia guardada…'
        : 'Tu asistencia está guardada en el celular. Se enviará sola cuando vuelva el internet.',
      'ninguna', false, 'Pendiente de envío ⏳', 'warning', false);
  }

  if (ctx.yaRegistrada) {
    return decision('LISTO', 'Asistencia registrada', 'Ya registraste tu asistencia hoy en este salón.',
      'ninguna', false, 'Asistencia registrada ✔', 'success', false);
  }

  if (ctx.dentroZona === null || ctx.precisionMetros === null) {
    return decision('ESPERA', 'Esperando GPS', 'Obteniendo tu ubicación…', 'ninguna', false,
      'Esperando ubicación…', 'medium', false);
  }

  // --- R4: GPS impreciso (se revisa primero: si el GPS no es confiable, "dentro/fuera" tampoco lo es) ---
  if (ctx.precisionMetros > PRECISION_MAXIMA_METROS) {
    return decision('R4', 'GPS impreciso',
      `La señal GPS tiene un error de ±${Math.round(ctx.precisionMetros)} m. Sal a un lugar abierto o acércate a una ventana.`,
      'ninguna', false, 'Señal GPS insuficiente', 'warning', false);
  }

  // --- R3: Fuera de la zona -> modo navegación ---
  if (!ctx.dentroZona) {
    return decision('R3', 'Modo navegación',
      'Estás fuera del salón. Sigue la brújula para llegar.',
      'ninguna', false, 'Fuera del salón', 'danger', true);
  }

  // --- R2: Dentro + sin conexión -> guardar pendiente ---
  if (!ctx.conectado) {
    return decision('R2', 'Modo sin conexión',
      'Estás en el salón pero sin internet. Tu asistencia se guardará en el celular y se enviará automáticamente al reconectarte.',
      'guardar-pendiente', true, 'Guardar asistencia sin conexión', 'tertiary', false);
  }

  // --- R1: Dentro + con conexión + GPS preciso -> registrar en línea ---
  const via = ctx.tipoConexion === 'cellular' ? 'datos móviles' : ctx.tipoConexion === 'wifi' ? 'WiFi' : 'internet';
  return decision('R1', 'Registro en línea',
    `Estás dentro del salón y conectado por ${via}. Puedes registrar tu asistencia.`,
    'registrar-en-linea', true, 'Registrar asistencia', 'success', false);
}

function decision(
  regla: IdRegla, nombre: string, mensaje: string, accion: Accion, botonHabilitado: boolean,
  textoBoton: string, color: Decision['color'], mostrarNavegacion: boolean,
): Decision {
  return { regla, nombre, mensaje, accion, botonHabilitado, textoBoton, color, mostrarNavegacion };
}
