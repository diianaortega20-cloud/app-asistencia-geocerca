import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import {
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonSpinner,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { locateOutline, navigateOutline, radioOutline, timeOutline } from 'ionicons/icons';
import { Coordenadas } from '../core/models';

/** Tarjeta que muestra latitud, longitud, precisión y hora de la lectura GPS. */
@Component({
  selector: 'app-tarjeta-coordenadas',
  imports: [
    DecimalPipe, DatePipe,
    IonCard, IonCardHeader, IonCardTitle, IonCardContent,
    IonList, IonItem, IonLabel, IonNote, IonIcon, IonSpinner,
  ],
  template: `
    <ion-card>
      <ion-card-header>
        <ion-card-title>{{ titulo() }}</ion-card-title>
      </ion-card-header>
      <ion-card-content>
        @if (coords(); as c) {
          <ion-list lines="none">
            <ion-item>
              <ion-icon name="navigate-outline" slot="start" color="primary"></ion-icon>
              <ion-label>Latitud</ion-label>
              <ion-note slot="end" class="valor">{{ c.latitud | number: '1.6-6' }}</ion-note>
            </ion-item>
            <ion-item>
              <ion-icon name="locate-outline" slot="start" color="primary"></ion-icon>
              <ion-label>Longitud</ion-label>
              <ion-note slot="end" class="valor">{{ c.longitud | number: '1.6-6' }}</ion-note>
            </ion-item>
            <ion-item>
              <ion-icon name="radio-outline" slot="start" [color]="c.precision <= 50 ? 'success' : 'warning'"></ion-icon>
              <ion-label>Precisión</ion-label>
              <ion-note slot="end" class="valor">± {{ c.precision | number: '1.0-0' }} m</ion-note>
            </ion-item>
            <ion-item>
              <ion-icon name="time-outline" slot="start" color="medium"></ion-icon>
              <ion-label>Última lectura</ion-label>
              <ion-note slot="end" class="valor">{{ c.timestamp | date: 'HH:mm:ss' }}</ion-note>
            </ion-item>
          </ion-list>
        } @else {
          <div class="esperando">
            <ion-spinner name="crescent"></ion-spinner>
            <p>Buscando señal GPS…</p>
          </div>
        }
      </ion-card-content>
    </ion-card>
  `,
  styles: `
    .valor { font-family: monospace; font-size: 1rem; color: var(--ion-text-color); }
    .esperando { display: flex; flex-direction: column; align-items: center; padding: 12px; gap: 8px; }
  `,
})
export class TarjetaCoordenadasComponent {
  readonly coords = input<Coordenadas | null>(null);
  readonly titulo = input('Mi ubicación');

  constructor() {
    addIcons({ navigateOutline, locateOutline, radioOutline, timeOutline });
  }
}
