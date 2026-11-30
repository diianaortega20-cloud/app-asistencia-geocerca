import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  AlertController, IonBadge, IonButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonIcon,
  IonItem, IonLabel, IonList, IonListHeader, IonRefresher, IonRefresherContent, IonSkeletonText,
  IonText, IonTitle, IonToolbar, NavController, RefresherCustomEvent,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, calendarOutline, logOutOutline, schoolOutline } from 'ionicons/icons';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Salon } from '../../core/models';
import { SesionService } from '../../core/sesion.service';
import { guardarSalonesCache, leerSalonesCache } from '../../core/salones-cache';
import axios from 'axios';

@Component({
  selector: 'app-salones',
  templateUrl: './salones.page.html',
  imports: [
    RouterLink,
    IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonContent,
    IonRefresher, IonRefresherContent, IonList, IonListHeader, IonItem, IonLabel, IonBadge,
    IonSkeletonText, IonText, IonFab, IonFabButton,
  ],
})
export class SalonesPage {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly nav = inject(NavController);
  private readonly alertas = inject(AlertController);
  readonly sesion = inject(SesionService);

  readonly salones = signal<Salon[]>([]);
  readonly cargando = signal(true);
  readonly error = signal<string | null>(null);
  readonly usandoCache = signal(false);

  constructor() {
    addIcons({ add, calendarOutline, logOutOutline, schoolOutline });
  }

  /** Se ejecuta cada vez que entras a la pantalla (también al regresar de "Nuevo salón"). */
  ionViewWillEnter(): void {
    this.cargar();
  }

  async cargar(evento?: RefresherCustomEvent): Promise<void> {
    if (!evento) this.cargando.set(true);
    this.error.set(null);
    try {
      const r = await this.api.get<{ ok: boolean; salones: Salon[] }>('/salones.php');
      this.salones.set(r.salones);
      guardarSalonesCache(r.salones);
      this.usandoCache.set(false);
    } catch (e) {
      // Sin internet: mostramos la última lista guardada (para poder usar la regla R2)
      const copia = axios.isAxiosError(e) && !e.response ? leerSalonesCache() : null;
      if (copia) {
        this.salones.set(copia);
        this.usandoCache.set(true);
      } else {
        this.error.set(ApiService.mensajeDeError(e));
      }
    } finally {
      this.cargando.set(false);
      evento?.target.complete();
    }
  }

  async cerrarSesion(): Promise<void> {
    const alerta = await this.alertas.create({
      header: 'Cerrar sesión',
      message: '¿Seguro que quieres salir?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Salir',
          role: 'confirm',
          handler: () => {
            this.auth.logout();
            this.nav.navigateRoot('/login');
          },
        },
      ],
    });
    await alerta.present();
  }
}
