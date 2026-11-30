import { DecimalPipe } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, inject, input, signal } from '@angular/core';
import { IonButton, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonIcon, IonText } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronDownOutline, chevronUpOutline, compassOutline } from 'ionicons/icons';
import { BrujulaService } from '../core/brujula.service';
import { normalizarGrados, puntoCardinal } from '../core/geo.util';

/**
 * Brújula que apunta hacia el salón.
 *  - El disco (N, E, S, O) gira para que la "N" siempre señale el norte real.
 *  - La flecha verde gira para señalar el salón.
 *
 * Flecha = rumbo hacia el salón (GPS) − rumbo del celular (sensor de orientación)
 */
@Component({
  selector: 'app-brujula',
  imports: [DecimalPipe, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton, IonIcon, IonText],
  template: `
    <ion-card>
      <ion-card-header>
        <ion-card-title>
          <ion-icon name="compass-outline"></ion-icon> Brújula hacia el salón
        </ion-card-title>
      </ion-card-header>

      <ion-card-content>
        @if (!b.activa()) {
          <p>Usa el sensor de orientación del celular para indicarte hacia dónde caminar.</p>
          <ion-button expand="block" (click)="b.iniciar()">Activar brújula</ion-button>
        }

        @if (b.error(); as err) {
          <ion-text color="danger"><p>{{ err }}</p></ion-text>
          @if (b.activa()) {
            <ion-button size="small" fill="outline" (click)="reiniciar()">Reintentar</ion-button>
          }
        }

        @if (b.rumbo() !== null) {
          <!-- Dibujo de la brújula -->
          <div class="dial">
            <svg viewBox="-100 -100 200 200" role="img" aria-label="Brújula">
              <!-- Marca fija: la parte de arriba del celular -->
              <polygon class="tope" points="0,-98 -6,-86 6,-86"></polygon>

              <!-- Disco que gira: la N apunta al norte real -->
              <g [attr.transform]="'rotate(' + (-(b.rumbo() ?? 0)) + ')'">
                <circle class="disco" r="84"></circle>
                <!-- 36 rayitas cada 10° (perímetro del círculo r=79 ≈ 496.4 / 36 = 13.79) -->
                <circle class="marcas" r="79" stroke-dasharray="1.5 12.29"></circle>
                <line class="mayor" x1="0" y1="-84" x2="0" y2="-70"></line>
                <line class="mayor" x1="84" y1="0" x2="70" y2="0"></line>
                <line class="mayor" x1="0" y1="84" x2="0" y2="70"></line>
                <line class="mayor" x1="-84" y1="0" x2="-70" y2="0"></line>
                <text class="norte" x="0" y="-52">N</text>
                <text x="52" y="5">E</text>
                <text x="0" y="62">S</text>
                <text x="-52" y="5">O</text>
              </g>

              <!-- Flecha hacia el salón -->
              <!-- (sin @if dentro del SVG: se oculta con visibility mientras no hay GPS) -->
              <g [attr.transform]="'rotate(' + (giro() ?? 0) + ')'" [attr.visibility]="giro() === null ? 'hidden' : 'visible'">
                <polygon class="flecha" [class.de-frente]="deFrente()" points="0,-62 -14,-20 -5,-24 -5,30 5,30 5,-24 14,-20"></polygon>
              </g>
              <circle class="eje" r="5"></circle>
            </svg>
          </div>

          <p class="indicacion" [class.ok]="deFrente() || dentro()">{{ indicacion() }}</p>

          <!-- Datos crudos del sensor -->
          <button class="ver-datos" (click)="verDatos.set(!verDatos())">
            Datos del sensor
            <ion-icon [name]="verDatos() ? 'chevron-up-outline' : 'chevron-down-outline'"></ion-icon>
          </button>
          @if (verDatos()) {
            <div class="datos">
              <div><span>alpha (eje Z)</span><strong>{{ b.alpha() | number: '1.1-1' }}°</strong></div>
              <div><span>beta (eje X)</span><strong>{{ b.beta() | number: '1.1-1' }}°</strong></div>
              <div><span>gamma (eje Y)</span><strong>{{ b.gamma() | number: '1.1-1' }}°</strong></div>
              <div><span>Rumbo del celular</span><strong>{{ b.rumbo() | number: '1.0-0' }}° {{ cardinal(b.rumbo()) }}</strong></div>
              @if (rumboSalon() !== null) {
                <div><span>Rumbo al salón (GPS)</span><strong>{{ rumboSalon() | number: '1.0-0' }}° {{ cardinal(rumboSalon()) }}</strong></div>
              }
              <div><span>Tipo de lectura</span><strong>{{ textoFuente() }}</strong></div>
              <div><span>Eventos recibidos</span><strong>{{ b.totalEventos() }}</strong></div>
            </div>
          }

          @if (b.fuente() === 'relativa') {
            <ion-text color="warning">
              <p class="nota">⚠️ Lectura relativa: la “N” no es el norte real (sin magnetómetro o simulación).</p>
            </ion-text>
          }
          <p class="nota">
            Sostén el celular horizontal. Si la flecha no apunta bien, muévelo en forma de “8” para calibrar la brújula.
          </p>
        }
      </ion-card-content>
    </ion-card>
  `,
  styles: `
    ion-card-title { display: flex; align-items: center; gap: 6px; font-size: 1.1rem; }
    .dial { max-width: 240px; margin: 0 auto; }
    svg { width: 100%; }
    .disco { fill: var(--ion-color-light); stroke: var(--ion-color-medium); stroke-width: 1.5; }
    .marcas { fill: none; stroke: var(--ion-color-medium); stroke-width: 6; }
    .mayor { stroke: var(--ion-color-medium-shade); stroke-width: 2.5; }
    text { font-size: 15px; font-weight: 700; text-anchor: middle; fill: var(--ion-color-medium-shade); }
    .norte { fill: var(--ion-color-danger); font-size: 18px; }
    .tope { fill: var(--ion-color-dark); }
    .flecha { fill: var(--ion-color-primary); stroke: #fff; stroke-width: 1.5; }
    .flecha.de-frente { fill: var(--ion-color-success); }
    .eje { fill: var(--ion-color-dark); }
    .indicacion { text-align: center; font-size: 1.1rem; font-weight: 600; margin: 8px 0; }
    .indicacion.ok { color: var(--ion-color-success-shade); }
    .ver-datos {
      display: flex; align-items: center; gap: 4px; margin: 4px auto;
      background: none; border: none; color: var(--ion-color-primary); font-size: 0.9rem;
    }
    .datos { font-family: monospace; font-size: 0.85rem; background: var(--ion-color-light); border-radius: 10px; padding: 10px 12px; }
    .datos div { display: flex; justify-content: space-between; padding: 2px 0; }
    .nota { font-size: 0.8rem; color: var(--ion-color-medium-shade); margin-top: 8px; }
  `,
})
export class BrujulaComponent implements OnInit, OnDestroy {
  readonly b = inject(BrujulaService);

  /** Rumbo desde mi ubicación hacia el salón (0° = Norte). Lo calcula la página con el GPS. */
  readonly rumboSalon = input<number | null>(null);

  /** Si ya estás dentro de la geocerca, la brújula solo lo indica. */
  readonly dentro = input(false);

  readonly verDatos = signal(false);

  /** Cuánto debe girar la flecha respecto a la parte de arriba del celular (-180 a 180). */
  readonly giro = computed(() => {
    const salon = this.rumboSalon();
    const celular = this.b.rumbo();
    if (salon === null || celular === null) return null;
    const g = normalizarGrados(salon - celular);
    return g > 180 ? g - 360 : g;
  });

  readonly deFrente = computed(() => {
    const g = this.giro();
    return g !== null && Math.abs(g) <= 15;
  });

  readonly indicacion = computed(() => {
    const g = this.giro();
    if (g === null) return 'Esperando ubicación GPS…';
    if (this.dentro()) return '✔ Ya estás dentro del salón';
    if (Math.abs(g) <= 15) return '¡Vas de frente al salón!';
    const grados = Math.round(Math.abs(g));
    return g > 0 ? `Gira ${grados}° a la derecha ↻` : `Gira ${grados}° a la izquierda ↺`;
  });

  readonly textoFuente = computed(() => {
    switch (this.b.fuente()) {
      case 'absoluta': return 'Absoluta (norte real)';
      case 'ios': return 'iOS (webkitCompassHeading)';
      case 'relativa': return 'Relativa';
      default: return '—';
    }
  });

  constructor() {
    addIcons({ compassOutline, chevronDownOutline, chevronUpOutline });
  }

  ngOnInit(): void {
    // En Android se puede iniciar solo; en iPhone hay que esperar a que toquen el botón
    if (!this.b.requierePermiso) {
      this.b.iniciar();
    }
  }

  ngOnDestroy(): void {
    this.b.detener();
  }

  reiniciar(): void {
    this.b.detener();
    this.b.iniciar();
  }

  cardinal(grados: number | null): string {
    return grados === null ? '' : puntoCardinal(grados);
  }
}
