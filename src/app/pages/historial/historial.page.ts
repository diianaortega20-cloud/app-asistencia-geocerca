import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import {
  IonBackButton, IonButtons, IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonListHeader, IonNote,
  IonRefresher, IonRefresherContent, IonSpinner, IonText, IonTitle, IonToolbar, RefresherCustomEvent,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { checkmarkDoneOutline, timeOutline } from 'ionicons/icons';
import { ApiService } from '../../core/api.service';
import { Asistencia } from '../../core/models';
import { SesionService } from '../../core/sesion.service';
import { PendientesService } from '../../core/pendientes.service';

@Component({
  selector: 'app-historial',
  templateUrl: './historial.page.html',
  imports: [
    DatePipe,
    IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent, IonRefresher, IonRefresherContent,
    IonList, IonListHeader, IonItem, IonLabel, IonNote, IonIcon, IonSpinner, IonText,
  ],
})
export class HistorialPage {
  private readonly api = inject(ApiService);
  readonly sesion = inject(SesionService);
  readonly pendientes = inject(PendientesService);

  readonly asistencias = signal<Asistencia[]>([]);
  readonly cargando = signal(true);
  readonly error = signal<string | null>(null);

  constructor() {
    addIcons({ checkmarkDoneOutline, timeOutline });
  }

  ionViewWillEnter(): void {
    this.cargar();
  }

  async cargar(evento?: RefresherCustomEvent): Promise<void> {
    this.error.set(null);
    try {
      const r = await this.api.get<{ ok: boolean; asistencias: Asistencia[] }>('/asistencias.php');
      this.asistencias.set(r.asistencias);
    } catch (e) {
      this.error.set(ApiService.mensajeDeError(e));
    } finally {
      this.cargando.set(false);
      evento?.target.complete();
    }
  }

  /** MySQL manda "2026-11-15 09:30:00"; lo convertimos a fecha de JavaScript. */
  aFecha(texto: string): Date {
    return new Date(texto.replace(' ', 'T'));
  }
}
