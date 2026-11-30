import { Component, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';
import { PendientesService } from './core/pendientes.service';

@Component({
  selector: 'app-root',
  imports: [IonApp, IonRouterOutlet],
  template: `
    <ion-app>
      <ion-router-outlet></ion-router-outlet>
    </ion-app>
  `,
})
export class AppComponent {
  // Se crea al abrir la app para que la cola sin conexión (regla R2)
  // se envíe sola al volver el internet, sin importar en qué pantalla estés.
  private readonly pendientes = inject(PendientesService);
}
