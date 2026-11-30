import { Component, OnDestroy, computed, inject, input, signal } from '@angular/core';
import {
  IonBackButton, IonButton, IonButtons, IonCard, IonCardContent, IonContent, IonHeader, IonIcon, IonSpinner,
  IonText, IonTitle, IonToolbar, ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { checkmarkCircle, closeCircle, mapOutline, warningOutline } from 'ionicons/icons';
import axios from 'axios';
import { ApiService } from '../../core/api.service';
import { desplazamientoMetros, distanciaMetros, formatearDistancia, rumboGrados } from '../../core/geo.util';
import { Coordenadas, RespuestaMensaje, Salon } from '../../core/models';
import { PendientesService } from '../../core/pendientes.service';
import { RedService } from '../../core/red.service';
import { Contexto, evaluarReglas } from '../../core/reglas';
import { guardarSalonesCache, leerSalonesCache } from '../../core/salones-cache';
import { SesionService } from '../../core/sesion.service';
import { ErrorUbicacion, UbicacionService } from '../../core/ubicacion.service';
import { AvisoUbicacionComponent } from '../../components/aviso-ubicacion.component';
import { TarjetaCoordenadasComponent } from '../../components/tarjeta-coordenadas.component';
import { AvisoRedComponent } from '../../components/aviso-red.component';
import { BrujulaComponent } from '../../components/brujula.component';
import { PanelReglasComponent } from '../../components/panel-reglas.component';

@Component({
  selector: 'app-asistencia',
  templateUrl: './asistencia.page.html',
  styleUrls: ['./asistencia.page.scss'],
  imports: [
    TarjetaCoordenadasComponent, AvisoUbicacionComponent, AvisoRedComponent, BrujulaComponent, PanelReglasComponent,
    IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent,
    IonCard, IonCardContent, IonButton, IonIcon, IonSpinner, IonText,
  ],
})
export class AsistenciaPage implements OnDestroy {
  private readonly ubicacion = inject(UbicacionService);
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastController);
  readonly sesion = inject(SesionService);
  readonly red = inject(RedService);
  readonly pendientes = inject(PendientesService);

  /** Viene de la URL /asistencia/:id (withComponentInputBinding) */
  readonly id = input.required<string>();

  readonly salon = signal<Salon | null>(null);
  readonly coords = signal<Coordenadas | null>(null);
  readonly errorUbicacion = signal<ErrorUbicacion | null>(null);
  readonly errorApi = signal<string | null>(null);
  readonly usandoCache = signal(false);
  readonly enviando = signal(false);
  readonly registrada = signal(false);

  private idSeguimiento: string | null = null;

  // ---------- Cálculos que se actualizan solos con cada lectura GPS ----------

  readonly distancia = computed(() => {
    const s = this.salon();
    const c = this.coords();
    return s && c ? distanciaMetros(c.latitud, c.longitud, s.latitud, s.longitud) : null;
  });

  readonly dentro = computed(() => {
    const d = this.distancia();
    const s = this.salon();
    return d !== null && s !== null && d <= s.radio_metros;
  });

  readonly textoDistancia = computed(() => {
    const d = this.distancia();
    return d === null ? '—' : formatearDistancia(d);
  });

  readonly textoFaltante = computed(() => {
    const d = this.distancia();
    const s = this.salon();
    return d !== null && s ? formatearDistancia(Math.max(0, d - s.radio_metros)) : '';
  });

  // ---------- REGLAS POR CONTEXTO ----------

  /** Variables de contexto actuales (se recalculan solas con cada lectura GPS o cambio de red). */
  readonly contexto = computed<Contexto>(() => {
    const s = this.salon();
    const c = this.coords();
    return {
      dentroZona: c && s ? this.dentro() : null,
      conectado: this.red.conectado(),
      tipoConexion: this.red.tipo(),
      precisionMetros: c?.precision ?? null,
      esProfesor: this.sesion.esProfesor(),
      yaRegistrada: this.registrada() || (s !== null && this.pendientes.yaEnviadaHoy(s.id)),
      tienePendiente: s !== null && this.pendientes.tienePendiente(s.id),
    };
  });

  /** Qué regla aplica y cómo debe comportarse la pantalla. */
  readonly decision = computed(() => evaluarReglas(this.contexto()));

  readonly puedeRegistrar = computed(() => this.decision().botonHabilitado && !this.enviando());

  /** Dirección (0° = Norte) desde donde estoy hacia el salón. La usa la brújula. */
  readonly rumboAlSalon = computed(() => {
    const s = this.salon();
    const c = this.coords();
    return s && c ? rumboGrados(c.latitud, c.longitud, s.latitud, s.longitud) : null;
  });

  /** Datos para el mini mapa SVG: círculo del salón y punto del usuario. */
  readonly mapa = computed(() => {
    const s = this.salon();
    const c = this.coords();
    const d = this.distancia();
    if (!s || !c || d === null) return null;

    const { x, y } = desplazamientoMetros(s.latitud, s.longitud, c.latitud, c.longitud);
    const alcance = Math.max(s.radio_metros * 1.3, d * 1.15);
    const escala = 90 / alcance; // el dibujo mide de -100 a 100

    return {
      radioSalon: s.radio_metros * escala,
      x: x * escala,
      y: -y * escala, // en SVG la "y" crece hacia abajo
      radioPrecision: Math.min(c.precision * escala, 95),
    };
  });

  readonly enlaceMapa = computed(() => {
    const s = this.salon();
    return s ? `https://www.google.com/maps?q=${s.latitud},${s.longitud}` : '#';
  });

  constructor() {
    addIcons({ checkmarkCircle, closeCircle, mapOutline, warningOutline });
  }

  // ---------- Ciclo de vida de la pantalla (Ionic) ----------

  async ionViewDidEnter(): Promise<void> {
    if (!this.salon()) {
      await this.cargarSalon();
    }
    if (this.salon()) {
      await this.iniciarSeguimiento();
    }
  }

  ionViewWillLeave(): void {
    this.detenerSeguimiento();
  }

  ngOnDestroy(): void {
    this.detenerSeguimiento();
  }

  // ---------- Acciones ----------

  async cargarSalon(): Promise<void> {
    this.errorApi.set(null);
    let salones: Salon[] | null = null;
    try {
      const r = await this.api.get<{ ok: boolean; salones: Salon[] }>('/salones.php');
      salones = r.salones;
      guardarSalonesCache(salones);
      this.usandoCache.set(false);
    } catch (e) {
      // Sin internet: usamos la última copia guardada de los salones
      salones = axios.isAxiosError(e) && !e.response ? leerSalonesCache() : null;
      if (!salones) {
        this.errorApi.set(ApiService.mensajeDeError(e));
        return;
      }
      this.usandoCache.set(true);
    }

    const encontrado = salones.find((s) => s.id === Number(this.id()));
    if (encontrado) {
      this.salon.set(encontrado);
    } else {
      this.errorApi.set('El salón no existe.');
    }
  }

  async iniciarSeguimiento(): Promise<void> {
    await this.detenerSeguimiento();
    this.errorUbicacion.set(null);
    try {
      this.idSeguimiento = await this.ubicacion.seguir(
        (c) => {
          this.coords.set(c);
          this.errorUbicacion.set(null);
        },
        (err) => this.errorUbicacion.set(err),
      );
    } catch (e) {
      this.errorUbicacion.set(this.ubicacion.traducirError(e));
    }
  }

  async detenerSeguimiento(): Promise<void> {
    const id = this.idSeguimiento;
    this.idSeguimiento = null;
    await this.ubicacion.detener(id);
  }

  /** El botón hace algo distinto según la regla que aplique (R1 o R2). */
  async registrar(): Promise<void> {
    const s = this.salon();
    const c = this.coords();
    if (!s || !c || !this.puedeRegistrar()) return;

    if (this.decision().accion === 'guardar-pendiente') {
      await this.guardarSinConexion(s, c);
    } else {
      await this.registrarEnLinea(s, c);
    }
  }

  /** R2: sin internet -> se guarda en el celular y se envía sola al reconectar. */
  private async guardarSinConexion(s: Salon, c: Coordenadas): Promise<void> {
    this.pendientes.agregar({
      salon_id: s.id,
      salon_nombre: s.nombre,
      latitud: c.latitud,
      longitud: c.longitud,
      precision_metros: Math.round(c.precision * 100) / 100,
    });
    const t = await this.toast.create({
      message: '💾 Sin conexión: asistencia guardada en el celular. Se enviará al volver el internet.',
      color: 'tertiary', duration: 3500, position: 'top',
    });
    await t.present();
  }

  /** R1: con internet -> se envía al servidor. */
  private async registrarEnLinea(s: Salon, c: Coordenadas): Promise<void> {
    this.enviando.set(true);
    this.errorApi.set(null);
    try {
      const r = await this.api.post<RespuestaMensaje>('/asistencias.php', {
        salon_id: s.id,
        latitud: c.latitud,
        longitud: c.longitud,
        precision_metros: Math.round(c.precision * 100) / 100,
      });
      this.registrada.set(true);
      const t = await this.toast.create({ message: r.mensaje, color: 'success', duration: 3000, position: 'top' });
      await t.present();
    } catch (e) {
      // El sensor decía "conectado" pero el servidor no respondió: aplicamos R2 como respaldo
      if (axios.isAxiosError(e) && !e.response) {
        await this.guardarSinConexion(s, c);
        return;
      }
      const datos = ApiService.datosDeError<RespuestaMensaje>(e);
      let mensaje = ApiService.mensajeDeError(e);
      if (datos?.distancia_metros !== undefined) {
        mensaje += ` El servidor midió ${formatearDistancia(datos.distancia_metros)} (máximo ${datos.radio_metros} m).`;
      }
      this.errorApi.set(mensaje);
      if (mensaje.startsWith('Ya registraste')) {
        this.registrada.set(true);
      }
    } finally {
      this.enviando.set(false);
    }
  }
}
