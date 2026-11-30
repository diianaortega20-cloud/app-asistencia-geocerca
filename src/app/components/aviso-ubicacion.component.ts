import { Component, computed, input, output } from '@angular/core';
import { IonButton, IonCard, IonCardContent, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { alertCircleOutline, lockClosedOutline, refreshOutline, timerOutline, wifiOutline } from 'ionicons/icons';
import { ErrorUbicacion } from '../core/ubicacion.service';

/** Muestra un error de ubicación (permiso rechazado, GPS apagado, etc.) con botón de reintentar. */
@Component({
  selector: 'app-aviso-ubicacion',
  imports: [IonCard, IonCardContent, IonIcon, IonButton],
  template: `
    <ion-card color="light" class="aviso">
      <ion-card-content>
        <div class="encabezado">
          <ion-icon [name]="icono()" color="danger"></ion-icon>
          <h2>{{ titulo() }}</h2>
        </div>
        <p>{{ error().message }}</p>
        <ion-button expand="block" (click)="reintentar.emit()">
          <ion-icon name="refresh-outline" slot="start"></ion-icon>
          Intentar de nuevo
        </ion-button>
      </ion-card-content>
    </ion-card>
  `,
  styles: `
    .aviso { border-left: 5px solid var(--ion-color-danger); }
    .encabezado { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
    .encabezado ion-icon { font-size: 2rem; }
    h2 { margin: 0; font-weight: 600; }
    p { margin-bottom: 14px; }
  `,
})
export class AvisoUbicacionComponent {
  readonly error = input.required<ErrorUbicacion>();
  readonly reintentar = output<void>();

  readonly titulo = computed(() => {
    switch (this.error().tipo) {
      case 'permiso-denegado': return 'Permiso de ubicación rechazado';
      case 'gps-apagado': return 'Ubicación desactivada';
      case 'tiempo-agotado': return 'Sin señal GPS';
      case 'no-soportado': return 'Ubicación no disponible';
      default: return 'Error de ubicación';
    }
  });

  readonly icono = computed(() => {
    switch (this.error().tipo) {
      case 'permiso-denegado': return 'lock-closed-outline';
      case 'gps-apagado': return 'wifi-outline';
      case 'tiempo-agotado': return 'timer-outline';
      default: return 'alert-circle-outline';
    }
  });

  constructor() {
    addIcons({ alertCircleOutline, lockClosedOutline, refreshOutline, timerOutline, wifiOutline });
  }
}
