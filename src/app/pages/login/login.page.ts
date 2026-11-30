import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonButton, IonContent, IonIcon, IonInput, IonInputPasswordToggle, IonItem, IonList, IonSpinner, IonText,
  NavController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { locationSharp } from 'ionicons/icons';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [
    FormsModule, RouterLink,
    IonContent, IonList, IonItem, IonInput, IonInputPasswordToggle, IonButton, IonIcon, IonSpinner, IonText,
  ],
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly nav = inject(NavController);

  readonly matricula = signal('');
  readonly password = signal('');
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);

  constructor() {
    addIcons({ locationSharp });
  }

  async entrar(): Promise<void> {
    if (!this.matricula().trim() || !this.password()) {
      this.error.set('Escribe tu matrícula y contraseña.');
      return;
    }

    this.cargando.set(true);
    this.error.set(null);
    try {
      await this.auth.login(this.matricula().trim(), this.password());
      this.password.set('');
      await this.nav.navigateRoot('/salones');
    } catch (e) {
      this.error.set(ApiService.mensajeDeError(e));
    } finally {
      this.cargando.set(false);
    }
  }
}
