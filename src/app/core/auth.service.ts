import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { RespuestaLogin, RespuestaMensaje } from './models';
import { SesionService } from './sesion.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly sesion = inject(SesionService);

  async login(matricula: string, password: string): Promise<void> {
    const respuesta = await this.api.post<RespuestaLogin>('/login.php', { matricula, password });
    this.sesion.guardar(respuesta.token, respuesta.usuario);
  }

  registro(matricula: string, nombre: string, password: string): Promise<RespuestaMensaje> {
    return this.api.post<RespuestaMensaje>('/registro.php', { matricula, nombre, password });
  }

  logout(): void {
    this.sesion.limpiar();
  }
}
