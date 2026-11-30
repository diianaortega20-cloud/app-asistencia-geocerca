import { Injectable, computed, signal } from '@angular/core';
import { ConnectionStatus, ConnectionType, Network } from '@capacitor/network';

// ============================================================
//  Servicio de RED (plugin @capacitor/network)
//
//  - Network.getStatus()                       -> lectura inicial
//  - Network.addListener('networkStatusChange') -> EVENTO que se dispara
//    cada vez que el teléfono se conecta, se desconecta o cambia de
//    WiFi a datos móviles (y viceversa).
//
//  Es un servicio "root": se crea una sola vez y escucha durante
//  toda la vida de la app.
// ============================================================

export interface CambioRed {
  conectado: boolean;
  tipo: ConnectionType;
  hora: number;
}

@Injectable({ providedIn: 'root' })
export class RedService {
  /** true = hay conexión. Empezamos suponiendo que sí, hasta la primera lectura. */
  readonly conectado = signal(true);

  /** 'wifi' | 'cellular' | 'none' | 'unknown' */
  readonly tipo = signal<ConnectionType>('unknown');

  /** Últimos cambios detectados por el evento (para mostrarlos en pantalla). */
  readonly historial = signal<CambioRed[]>([]);

  /** Cuántas veces se ha disparado el evento networkStatusChange. */
  readonly totalEventos = signal(0);

  readonly textoTipo = computed(() => {
    if (!this.conectado()) return 'Sin conexión';
    switch (this.tipo()) {
      case 'wifi': return 'WiFi';
      case 'cellular': return 'Datos móviles';
      default: return 'Conectado (tipo desconocido)';
    }
  });

  constructor() {
    this.iniciar();
  }

  private async iniciar(): Promise<void> {
    try {
      // 1) Lectura inicial
      this.aplicar(await Network.getStatus(), false);

      // 2) Escuchar el evento de cambios
      await Network.addListener('networkStatusChange', (estado) => {
        this.totalEventos.update((n) => n + 1);
        this.aplicar(estado, true);
      });
    } catch (error) {
      console.warn('[Red] No se pudo leer el estado de la red:', error);
    }
  }

  private aplicar(estado: ConnectionStatus, esEvento: boolean): void {
    this.conectado.set(estado.connected);
    this.tipo.set(estado.connectionType);

    if (esEvento) {
      const cambio: CambioRed = { conectado: estado.connected, tipo: estado.connectionType, hora: Date.now() };
      // Guardamos solo los últimos 5 cambios
      this.historial.update((lista) => [cambio, ...lista].slice(0, 5));
    }
  }
}
