import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SesionService } from './sesion.service';

/** Solo deja pasar si hay sesión iniciada. */
export const authGuard: CanActivateFn = () => {
  const sesion = inject(SesionService);
  return sesion.haySesion() ? true : inject(Router).parseUrl('/login');
};

/** Si ya hay sesión, no tiene caso ver el login: manda a salones. */
export const invitadoGuard: CanActivateFn = () => {
  const sesion = inject(SesionService);
  return sesion.haySesion() ? inject(Router).parseUrl('/salones') : true;
};

/** Solo profesores (crear salones). */
export const profesorGuard: CanActivateFn = () => {
  const sesion = inject(SesionService);
  return sesion.esProfesor() ? true : inject(Router).parseUrl('/salones');
};
