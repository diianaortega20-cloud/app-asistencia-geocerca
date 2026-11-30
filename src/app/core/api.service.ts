import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import axios, { AxiosError, AxiosInstance } from 'axios';
import { API_URL } from './config';
import { SesionService } from './sesion.service';

/**
 * Cliente HTTP de la app, hecho con Axios.
 * - Agrega el token (Authorization: Bearer ...) a cada petición.
 * - Si la API responde 401 (sesión vencida), cierra sesión y manda al login.
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);

  private readonly http: AxiosInstance = axios.create({
    baseURL: API_URL,
    timeout: 15000,
    headers: { 'Content-Type': 'application/json' },
  });

  constructor() {
    // Interceptor de petición: agrega el token
    this.http.interceptors.request.use((config) => {
      const token = this.sesion.token();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Interceptor de respuesta: maneja la sesión vencida
    this.http.interceptors.response.use(
      (respuesta) => respuesta,
      (error: AxiosError) => {
        const esLogin = error.config?.url?.includes('login.php');
        if (error.response?.status === 401 && !esLogin) {
          this.sesion.limpiar();
          this.router.navigateByUrl('/login', { replaceUrl: true });
        }
        return Promise.reject(error);
      },
    );
  }

  async get<T>(ruta: string): Promise<T> {
    const { data } = await this.http.get<T>(ruta);
    return data;
  }

  async post<T>(ruta: string, cuerpo: unknown): Promise<T> {
    const { data } = await this.http.post<T>(ruta, cuerpo);
    return data;
  }

  /** Convierte cualquier error de Axios en un mensaje entendible para el usuario. */
  static mensajeDeError(error: unknown): string {
    if (axios.isAxiosError(error)) {
      const mensajeApi = (error.response?.data as { mensaje?: string } | undefined)?.mensaje;
      if (mensajeApi) {
        return mensajeApi;
      }
      if (!error.response) {
        return 'No hay conexión con el servidor. Revisa que XAMPP esté encendido, que estés en la misma red WiFi y que la IP en config.ts sea correcta.';
      }
      return `Error del servidor (${error.response.status}).`;
    }
    return 'Ocurrió un error inesperado.';
  }

  /** Devuelve los datos JSON que vinieron en una respuesta de error (por ejemplo, la distancia en un 403). */
  static datosDeError<T>(error: unknown): T | null {
    return axios.isAxiosError(error) ? ((error.response?.data as T) ?? null) : null;
  }
}
