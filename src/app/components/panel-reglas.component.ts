import { Component, computed, input } from '@angular/core';
import { IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { gitBranchOutline } from 'ionicons/icons';
import { CATALOGO_REGLAS, Contexto, Decision, PRECISION_MAXIMA_METROS } from '../core/reglas';

/**
 * Muestra las variables de contexto actuales y qué regla se está aplicando.
 * Sirve para entender (y evidenciar) por qué la app se comporta como se comporta.
 */
@Component({
  selector: 'app-panel-reglas',
  imports: [IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonIcon],
  template: `
    <ion-card class="panel">
      <ion-card-header>
        <ion-card-title><ion-icon name="git-branch-outline"></ion-icon> Reglas por contexto</ion-card-title>
      </ion-card-header>
      <ion-card-content>
        <!-- Variables de contexto -->
        <div class="variables">
          <div class="var">
            <span class="etiqueta">📍 Zona</span>
            <span class="valor" [class]="claseZona()">{{ textoZona() }}</span>
          </div>
          <div class="var">
            <span class="etiqueta">📶 Conexión</span>
            <span class="valor" [class]="contexto().conectado ? 'ok' : 'mal'">{{ textoConexion() }}</span>
          </div>
          <div class="var">
            <span class="etiqueta">🎯 Precisión GPS</span>
            <span class="valor" [class]="clasePrecision()">{{ textoPrecision() }}</span>
          </div>
        </div>

        <!-- Reglas: la activa se resalta -->
        <div class="reglas">
          @for (r of reglas; track r.id) {
            <div class="regla" [class.activa]="r.id === decision().regla">
              <strong>{{ r.id }}</strong>
              <div>
                <div class="nombre">{{ r.nombre }}</div>
                <div class="condicion">Si: {{ r.condicion }}</div>
                <div class="condicion">→ {{ r.accion }}</div>
              </div>
            </div>
          }
        </div>

        <div class="resultado" [class]="'c-' + decision().color">
          <strong>{{ esRegla() ? 'Regla aplicada: ' + decision().regla + ' · ' : '' }}{{ decision().nombre }}</strong>
          <div>{{ decision().mensaje }}</div>
        </div>
      </ion-card-content>
    </ion-card>
  `,
  styles: `
    ion-card-title { display: flex; align-items: center; gap: 6px; font-size: 1.1rem; }
    .variables { display: grid; gap: 6px; margin-bottom: 10px; }
    .var { display: flex; justify-content: space-between; align-items: center; }
    .etiqueta { color: var(--ion-color-medium-shade); }
    .valor { font-weight: 700; padding: 2px 10px; border-radius: 12px; font-size: 0.85rem; }
    .ok { background: rgba(var(--ion-color-success-rgb), 0.15); color: var(--ion-color-success-shade); }
    .mal { background: rgba(var(--ion-color-danger-rgb), 0.15); color: var(--ion-color-danger-shade); }
    .neutro { background: var(--ion-color-light); color: var(--ion-color-medium-shade); }
    .reglas { display: grid; gap: 4px; margin-bottom: 10px; }
    .regla {
      display: flex; gap: 10px; padding: 6px 8px; border-radius: 8px;
      opacity: 0.45; border: 1px solid transparent; font-size: 0.85rem;
    }
    .regla strong { min-width: 24px; }
    .regla.activa {
      opacity: 1; border-color: var(--ion-color-primary);
      background: rgba(var(--ion-color-primary-rgb), 0.08);
    }
    .nombre { font-weight: 600; }
    .condicion { color: var(--ion-color-medium-shade); font-size: 0.8rem; }
    .resultado { border-radius: 10px; padding: 10px 12px; font-size: 0.9rem; border-left: 5px solid; }
    .c-success { border-color: var(--ion-color-success); background: rgba(var(--ion-color-success-rgb), 0.1); }
    .c-tertiary { border-color: var(--ion-color-tertiary); background: rgba(var(--ion-color-tertiary-rgb), 0.1); }
    .c-danger { border-color: var(--ion-color-danger); background: rgba(var(--ion-color-danger-rgb), 0.1); }
    .c-warning { border-color: var(--ion-color-warning); background: rgba(var(--ion-color-warning-rgb), 0.12); }
    .c-medium, .c-primary { border-color: var(--ion-color-medium); background: var(--ion-color-light); }
  `,
})
export class PanelReglasComponent {
  readonly contexto = input.required<Contexto>();
  readonly decision = input.required<Decision>();

  readonly reglas = CATALOGO_REGLAS;

  readonly esRegla = computed(() => ['R1', 'R2', 'R3', 'R4'].includes(this.decision().regla));

  readonly textoZona = computed(() => {
    const d = this.contexto().dentroZona;
    return d === null ? 'Sin lectura' : d ? 'Dentro' : 'Fuera';
  });

  readonly claseZona = computed(() => {
    const d = this.contexto().dentroZona;
    return d === null ? 'neutro' : d ? 'ok' : 'mal';
  });

  readonly textoConexion = computed(() => {
    const c = this.contexto();
    if (!c.conectado) return 'Sin conexión';
    return c.tipoConexion === 'wifi' ? 'WiFi' : c.tipoConexion === 'cellular' ? 'Datos móviles' : 'Conectado';
  });

  readonly textoPrecision = computed(() => {
    const p = this.contexto().precisionMetros;
    if (p === null) return 'Sin lectura';
    return `±${Math.round(p)} m (${p <= PRECISION_MAXIMA_METROS ? 'buena' : 'mala'})`;
  });

  readonly clasePrecision = computed(() => {
    const p = this.contexto().precisionMetros;
    return p === null ? 'neutro' : p <= PRECISION_MAXIMA_METROS ? 'ok' : 'mal';
  });

  constructor() {
    addIcons({ gitBranchOutline });
  }
}
