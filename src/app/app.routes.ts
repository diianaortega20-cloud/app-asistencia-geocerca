import { Routes } from '@angular/router';
import { authGuard, invitadoGuard, profesorGuard } from './core/guards';

export const routes: Routes = [
  { path: '', redirectTo: 'salones', pathMatch: 'full' },
  {
    path: 'login',
    canActivate: [invitadoGuard],
    loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'registro',
    canActivate: [invitadoGuard],
    loadComponent: () => import('./pages/registro/registro.page').then((m) => m.RegistroPage),
  },
  {
    path: 'salones',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/salones/salones.page').then((m) => m.SalonesPage),
  },
  {
    path: 'nuevo-salon',
    canActivate: [authGuard, profesorGuard],
    loadComponent: () => import('./pages/nuevo-salon/nuevo-salon.page').then((m) => m.NuevoSalonPage),
  },
  {
    path: 'asistencia/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/asistencia/asistencia.page').then((m) => m.AsistenciaPage),
  },
  {
    path: 'historial',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/historial/historial.page').then((m) => m.HistorialPage),
  },
  { path: '**', redirectTo: 'salones' },
];
