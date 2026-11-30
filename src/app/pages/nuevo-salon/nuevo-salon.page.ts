import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonInput, IonItem, IonLabel, IonList,
  IonNote, IonRange, IonSpinner, IonText, IonTitle, IonToolbar, NavController, ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { locateOutline, saveOutline } from 'ionicons/icons';
import { ApiService } from '../../core/api.service';
import { Coordenadas, RespuestaMensaje } from '../../core/models';
import { ErrorUbicacion, UbicacionService } from '../../core/ubicacion.service';
import { AvisoUbicacionComponent } from '../../components/aviso-ubicacion.component';
import { TarjetaCoordenadasComponent } from '../../components/tarjeta-coordenadas.component';

/** Pantalla del profesor: crea un salón usando su ubicación actual como centro de la geocerca. */
@Component({
  selector: 'app-nuevo-salon',
  templateUrl: './nuevo-salon.page.html',
  imports: [
    FormsModule, TarjetaCoordenadasComponent, AvisoUbicacionComponent,
    IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent,
    IonList, IonItem, IonInput, IonLabel, IonNote, IonRange, IonButton, IonIcon, IonSpinner, IonText,
  ],
})
export class NuevoSalonPage {
  private readonly ubicacion = inject(UbicacionService);
  private readonly api = inject(ApiService);
  private readonly nav = inject(NavController);
  private readonly toast = inject(ToastController);

  readonly nombre = signal('');
  readonly radio = signal(100);
  readonly coords = signal<Coordenadas | null>(null);
  readonly buscando = signal(false);
  readonly guardando = signal(false);
  readonly errorUbicacion = signal<ErrorUbicacion | null>(null);
  readonly errorApi = signal<string | null>(null);

  readonly puedeGuardar = computed(
    () => !!this.coords() && this.nombre().trim().length > 0 && !this.guardando(),
  );

  constructor() {
    addIcons({ locateOutline, saveOutline });
  }

  async usarMiUbicacion(): Promise<void> {
    this.buscando.set(true);
    this.errorUbicacion.set(null);
    try {
      this.coords.set(await this.ubicacion.posicionActual());
    } catch (e) {
      this.errorUbicacion.set(this.ubicacion.traducirError(e));
    } finally {
      this.buscando.set(false);
    }
  }

  async guardar(): Promise<void> {
    const c = this.coords();
    if (!c) return;

    this.guardando.set(true);
    this.errorApi.set(null);
    try {
      const r = await this.api.post<RespuestaMensaje>('/salones.php', {
        nombre: this.nombre().trim(),
        latitud: c.latitud,
        longitud: c.longitud,
        radio_metros: this.radio(),
      });
      const t = await this.toast.create({ message: r.mensaje, color: 'success', duration: 2000, position: 'top' });
      await t.present();
      await this.nav.navigateBack('/salones');
    } catch (e) {
      this.errorApi.set(ApiService.mensajeDeError(e));
    } finally {
      this.guardando.set(false);
    }
  }
}
