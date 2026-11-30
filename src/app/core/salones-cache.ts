import { Salon } from './models';

// ============================================================
//  Copia local de la lista de salones.
//  Permite abrir un salón aunque no haya internet (necesario para la regla R2):
//  el GPS funciona sin conexión, pero los datos del salón vienen del servidor.
// ============================================================

const STORAGE_SALONES = 'asistencia_salones_cache';

export function guardarSalonesCache(salones: Salon[]): void {
  localStorage.setItem(STORAGE_SALONES, JSON.stringify(salones));
}

export function leerSalonesCache(): Salon[] | null {
  try {
    const json = localStorage.getItem(STORAGE_SALONES);
    return json ? (JSON.parse(json) as Salon[]) : null;
  } catch {
    return null;
  }
}
