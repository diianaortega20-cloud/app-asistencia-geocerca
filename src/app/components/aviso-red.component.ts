import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cellularOutline, chevronDownOutline, chevronUpOutline, cloudOfflineOutline, wifiOutline } from 'ionicons/icons';
import { RedService } from '../core/red.service';

/**
 * Barra que muestra el estado de la red en tiempo real.
 * Al tocarla se despliegan los datos del evento networkStatusChange.
 */
@Component({
  selector: 'app-aviso-red',
  imports: [DatePipe, IonIcon],
  template: `
    <div class="barra" [class]="clase()" (click)="abierto.set(!abierto())">
      <ion-icon [name]="icono()"></ion-icon>
      <span class="texto">{{ red.textoTipo() }}</span>
      @if (!red.conectado()) {
        <span class="detalle">· Modo sin conexión: tu asistencia se guardará y se enviará al reconectar</span>
      }
      <ion-icon class="flecha" [name]="abierto() ? 'chevron-up-outline' : 'chevron-down-outline'"></ion-icon>
    </div>

    @if (abierto()) {
      <div class="datos">
        <div><strong>connected:</strong> {{ red.conectado() }}</div>
        <div><strong>connectionType:</strong> "{{ red.tipo() }}"</div>
        <div><strong>Eventos networkStatusChange:</strong> {{ red.totalEventos() }}</div>
        @if (red.historial().length) {
          <div class="lista">
            @for (c of red.historial(); track c.hora) {
              <div>{{ c.hora | date: 'HH:mm:ss' }} → {{ c.conectado ? c.tipo : 'none (desconectado)' }}</div>
            }
          </div>
        } @else {
          <div class="lista">Apaga el WiFi o los datos para ver el evento.</div>
        }
      </div>
    }
  `,
  styles: `
    .barra {
      display: flex; align-items: center; gap: 8px;
      padding: 8px 12px; border-radius: 10px; margin-bottom: 8px;
      font-weight: 600; cursor: pointer; transition: background 0.3s;
    }
    .barra ion-icon { font-size: 1.3rem; }
    .barra .flecha { margin-left: auto; font-size: 1rem; }
    .detalle { font-weight: 400; font-size: 0.85rem; }
    .wifi { background: rgba(var(--ion-color-success-rgb), 0.15); color: var(--ion-color-success-shade); }
    .cellular { background: rgba(var(--ion-color-primary-rgb), 0.15); color: var(--ion-color-primary-shade); }
    .unknown { background: var(--ion-color-light); color: var(--ion-color-medium-shade); }
    .none { background: var(--ion-color-danger); color: var(--ion-color-danger-contrast); }
    .datos {
      font-family: monospace; font-size: 0.85rem;
      background: var(--ion-color-light); border-radius: 10px;
      padding: 10px 12px; margin-bottom: 10px;
    }
    .lista { margin-top: 6px; color: var(--ion-color-medium-shade); }
  `,
})
export class AvisoRedComponent {
  readonly red = inject(RedService);
  readonly abierto = signal(false);

  readonly clase = computed(() => (this.red.conectado() ? this.red.tipo() : 'none'));

  readonly icono = computed(() => {
    if (!this.red.conectado()) return 'cloud-offline-outline';
    return this.red.tipo() === 'cellular' ? 'cellular-outline' : 'wifi-outline';
  });

  constructor() {
    addIcons({ wifiOutline, cellularOutline, cloudOfflineOutline, chevronDownOutline, chevronUpOutline });
  }
}