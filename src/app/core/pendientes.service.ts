import { Injectable, effect, inject, signal, untracked } from '@angular/core';
import { ToastController } from '@ionic/angular';
import axios from 'axios';
import { ApiService } from './api.service';
import { RespuestaMensaje } from './models';
import { RedService } from './red.service';
import { SesionService } from './sesion.service';

// ============================================================
//  COLA DE ASISTENCIAS SIN CONEXIÓN (Regla R2)
//
//  - Si el alumno está en el salón pero sin internet, la asistencia
//    se guarda en el celular (localStorage).
//  - Cuando el sensor de red detecta que volvió la conexión
//    (evento networkStatusChange), se envían automáticamente.
//  - El servidor vuelve a validar la distancia, así que no se puede hacer trampa.
// ============================================================

export interface AsistenciaPendiente {
  idLocal: string;
  usuario_id: number;
  salon_id: number;
  salon_nombre: string;
  latitud: number;
  longitud: number;
  precision_metros: number;
  /** Momento en que se capturó (milisegundos) */
  capturada_en: number;
}

const STORAGE_PENDIENTES = 'asistencia_pendientes';

@Injectable({ providedIn: 'root' })
export class PendientesService {
  private readonly api = inject(ApiService);
  private readonly red = inject(RedService);
  private readonly sesion = inject(SesionService);
  private readonly toast = inject(ToastController);

  readonly pendientes = signal<AsistenciaPendiente[]>(this.leer());
  readonly enviando = signal(false);

  /** "usuario-salón" donde ya se registró asistencia en esta sesión (para no repetir). */
  private readonly enviadasHoy = signal<string[]>([]);

  constructor() {
    // Cada vez que cambia "conectado" (sensor de red) y vuelve a ser true,
    // intentamos enviar lo pendiente.
    effect(() => {
      const conectado = this.red.conectado();
      const hayPendientes = this.pendientes().length > 0;
      const hayUsuario = this.sesion.usuario() !== null; // también al iniciar sesión
      if (conectado && hayPendientes && hayUsuario) {
        untracked(() => this.enviarPendientes());
      }
    });
  }

  tienePendiente(salonId: number): boolean {
    const usuario = this.sesion.usuario()?.id;
    return this.pendientes().some((p) => p.salon_id === salonId && p.usuario_id === usuario);
  }

  yaEnviadaHoy(salonId: number): boolean {
    return this.enviadasHoy().includes(this.clave(salonId));
  }

  marcarEnviada(salonId: number): void {
    const clave = this.clave(salonId);
    this.enviadasHoy.update((lista) => (lista.includes(clave) ? lista : [...lista, clave]));
  }

  private clave(salonId: number): string {
    return `${this.sesion.usuario()?.id ?? 0}-${salonId}`;
  }

  /** Guarda una asistencia para enviarla después. */
  agregar(datos: Omit<AsistenciaPendiente, 'idLocal' | 'capturada_en' | 'usuario_id'>): void {
    const usuario = this.sesion.usuario();
    if (!usuario || this.tienePendiente(datos.salon_id)) return;

    const nueva: AsistenciaPendiente = {
      ...datos,
      usuario_id: usuario.id,
      idLocal: `${Date.now()}-${datos.salon_id}`,
      capturada_en: Date.now(),
    };
    this.guardar([...this.pendientes(), nueva]);
  }

  /** Intenta enviar todas las pendientes del usuario actual. */
  async enviarPendientes(): Promise<void> {
    const usuario = this.sesion.usuario();
    if (this.enviando() || !this.red.conectado() || !usuario) return;

    const mias = this.pendientes().filter((p) => p.usuario_id === usuario.id);
    if (mias.length === 0) return;

    this.enviando.set(true);
    try {
      for (const p of mias) {
        try {
          const r = await this.api.post<RespuestaMensaje>('/asistencias.php', {
            salon_id: p.salon_id,
            latitud: p.latitud,
            longitud: p.longitud,
            precision_metros: p.precision_metros,
          });
          this.quitar(p.idLocal);
          this.marcarEnviada(p.salon_id);
          await this.avisar(`📤 Asistencia pendiente enviada: ${r.mensaje}`, 'success');
        } catch (error) {
          if (axios.isAxiosError(error) && !error.response) {
            // Sigue sin llegar al servidor: la dejamos para el siguiente intento
            break;
          }
          // El servidor la rechazó (fuera de zona, duplicada, etc.): ya no tiene caso reintentar
          this.quitar(p.idLocal);
          if (ApiService.mensajeDeError(error).startsWith('Ya registraste')) {
            this.marcarEnviada(p.salon_id);
          }
          await this.avisar(`Asistencia pendiente de ${p.salon_nombre} rechazada: ${ApiService.mensajeDeError(error)}`, 'danger');
        }
      }
    } finally {
      this.enviando.set(false);
    }
  }

  private quitar(idLocal: string): void {
    this.guardar(this.pendientes().filter((p) => p.idLocal !== idLocal));
  }

  private guardar(lista: AsistenciaPendiente[]): void {
    localStorage.setItem(STORAGE_PENDIENTES, JSON.stringify(lista));
    this.pendientes.set(lista);
  }

  private leer(): AsistenciaPendiente[] {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_PENDIENTES) ?? '[]') as AsistenciaPendiente[];
    } catch {
      return [];
    }
  }

  private async avisar(mensaje: string, color: 'success' | 'danger'): Promise<void> {
    const t = await this.toast.create({ message: mensaje, color, duration: 3500, position: 'top' });
    await t.present();
  }
}
