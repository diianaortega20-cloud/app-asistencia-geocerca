import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'mx.escuela.asistenciageocerca',
  appName: 'Asistencia Geocerca',
  webDir: 'www',
  android: {
    // La app corre en https://localhost dentro del celular y la API de XAMPP es http://.
    // Sin esto, Android bloquea la petición por "contenido mixto".
    allowMixedContent: true,
  },
};

export default config;
