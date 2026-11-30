import { Contexto, evaluarReglas } from './reglas';

// ============================================================
//  Pruebas de las reglas por contexto.
//  Ejecutar con:  ng test
// ============================================================

/** Contexto base: alumno dentro del salón, con WiFi y GPS preciso. */
const base: Contexto = {
  dentroZona: true,
  conectado: true,
  tipoConexion: 'wifi',
  precisionMetros: 12,
  esProfesor: false,
  yaRegistrada: false,
  tienePendiente: false,
};

describe('Reglas por contexto', () => {
  it('Escenario 1 – R1: dentro + WiFi + GPS preciso -> registrar en línea', () => {
    const d = evaluarReglas(base);
    expect(d.regla).toBe('R1');
    expect(d.accion).toBe('registrar-en-linea');
    expect(d.botonHabilitado).toBe(true);
  });

  it('R1 también con datos móviles', () => {
    const d = evaluarReglas({ ...base, tipoConexion: 'cellular' });
    expect(d.regla).toBe('R1');
    expect(d.mensaje).toContain('datos móviles');
  });

  it('Escenario 2 – R2: dentro + sin conexión -> guardar pendiente', () => {
    const d = evaluarReglas({ ...base, conectado: false, tipoConexion: 'none' });
    expect(d.regla).toBe('R2');
    expect(d.accion).toBe('guardar-pendiente');
    expect(d.botonHabilitado).toBe(true);
  });

  it('Escenario 3 – R3: fuera de la zona (con o sin red) -> modo navegación, sin registro', () => {
    for (const conectado of [true, false]) {
      const d = evaluarReglas({ ...base, dentroZona: false, conectado });
      expect(d.regla).toBe('R3');
      expect(d.botonHabilitado).toBe(false);
      expect(d.mostrarNavegacion).toBe(true);
    }
  });

  it('Escenario 4 – R4: GPS impreciso bloquea aunque esté dentro y conectado', () => {
    const d = evaluarReglas({ ...base, precisionMetros: 300 });
    expect(d.regla).toBe('R4');
    expect(d.botonHabilitado).toBe(false);
  });

  it('R4 tiene prioridad sobre R3 (si el GPS no es confiable, "fuera" tampoco lo es)', () => {
    const d = evaluarReglas({ ...base, dentroZona: false, precisionMetros: 300 });
    expect(d.regla).toBe('R4');
  });

  it('Con una asistencia pendiente no deja guardar otra', () => {
    const d = evaluarReglas({ ...base, conectado: false, tienePendiente: true });
    expect(d.regla).toBe('LISTO');
    expect(d.botonHabilitado).toBe(false);
  });

  it('Sin lectura GPS todavía -> espera', () => {
    const d = evaluarReglas({ ...base, dentroZona: null, precisionMetros: null });
    expect(d.regla).toBe('ESPERA');
    expect(d.botonHabilitado).toBe(false);
  });

  it('El profesor nunca registra', () => {
    expect(evaluarReglas({ ...base, esProfesor: true }).botonHabilitado).toBe(false);
  });
});
