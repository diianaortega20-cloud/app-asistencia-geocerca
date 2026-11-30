import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonInputPasswordToggle, IonItem,
  IonList, IonSpinner, IonText, IonTitle, IonToolbar, NavController, ToastController,
} from '@ionic/angular';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-registro',
  templateUrl: './registro.page.html',
  imports: [
    FormsModule,
    IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent,
    IonList, IonItem, IonInput, IonInputPasswordToggle, IonButton, IonSpinner, IonText,
  ],
})
export class RegistroPage {
  private readonly auth = inject(AuthService);
  private readonly nav = inject(NavController);
  private readonly toast = inject(ToastController);

  readonly matricula = signal('');
  readonly nombre = signal('');
  readonly password = signal('');
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);

  async registrar(): Promise<void> {
    if (!this.matricula().trim() || !this.nombre().trim() || !this.password()) {
      this.error.set('Llena todos los campos.');
      return;
    }
    if (this.password().length < 6) {
      this.error.set('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    this.cargando.set(true);
    this.error.set(null);
    try {
      const r = await this.auth.registro(this.matricula().trim(), this.nombre().trim(), this.password());
      const t = await this.toast.create({ message: r.mensaje, color: 'success', duration: 2500, position: 'top' });
      await t.present();
      await this.nav.navigateBack('/login');
    } catch (e) {
      this.error.set(ApiService.mensajeDeError(e));
    } finally {
      this.cargando.set(false);
    }
  }
}
