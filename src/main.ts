import { bootstrapApplication } from '@angular/platform-browser';
import {
  PreloadAllModules,
  RouteReuseStrategy,
  provideRouter,
  withComponentInputBinding,
  withPreloading,
} from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular';

import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';

// Angular 22 + Ionic 9 usan detección de cambios "zoneless" por defecto.
// Por eso todo el estado de la app está en signals.
bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
    // withComponentInputBinding: el :id de la URL llega como input() a AsistenciaPage
    provideRouter(routes, withPreloading(PreloadAllModules), withComponentInputBinding()),
  ],
});
