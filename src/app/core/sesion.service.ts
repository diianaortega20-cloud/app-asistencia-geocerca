import { Injectable, computed, signal } from '@angular/core';
import { STORAGE_TOKEN, STORAGE_USUARIO } from './config';
import { Usuario } from './models';

/**
 * Guarda el token y el usuario que inició sesión.
 * Usa signals para que la interfaz se actualice sola cuando cambian.
 */
@Injectable({ providedIn: 'root' })
export class SesionService {
  private readonly _token = signal<string | null>(localStorage.getItem(STORAGE_TOKEN));
  private readonly _usuario = signal<Usuario | null>(this.leerUsuarioGuardado());

  readonly token = this._token.asReadonly();
  readonly usuario = this._usuario.asReadonly();
  readonly haySesion = computed(() => this._token() !== null && this._usuario() !== null);
  readonly esProfesor = computed(() => this._usuario()?.rol === 'profesor');

  guardar(token: string, usuario: Usuario): void {
    localStorage.setItem(STORAGE_TOKEN, token);
    localStorage.setItem(STORAGE_USUARIO, JSON.stringify(usuario));
    this._token.set(token);
    this._usuario.set(usuario);
  }

  limpiar(): void {
    localStorage.removeItem(STORAGE_TOKEN);
    localStorage.removeItem(STORAGE_USUARIO);
    this._token.set(null);
    this._usuario.set(null);
  }

  private leerUsuarioGuardado(): Usuario | null {
    try {
      const json = localStorage.getItem(STORAGE_USUARIO);
      return json ? (JSON.parse(json) as Usuario) : null;
    } catch {
      return null;
    }
  }
}
