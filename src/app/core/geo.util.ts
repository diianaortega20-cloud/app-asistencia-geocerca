// ============================================================
//  Fórmula de Haversine: distancia en metros entre dos puntos del planeta.
//  El servidor (PHP) usa exactamente la misma fórmula para validar.
// ============================================================

const RADIO_TIERRA_METROS = 6_371_000;

const aRadianes = (grados: number): number => (grados * Math.PI) / 180;

export function distanciaMetros(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const dLat = aRadianes(lat2 - lat1);
  const dLng = aRadianes(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(aRadianes(lat1)) * Math.cos(aRadianes(lat2)) * Math.sin(dLng / 2) ** 2;

  return RADIO_TIERRA_METROS * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Cuántos metros estás al este (x) y al norte (y) de un punto de referencia.
 * Aproximación plana, suficiente para distancias cortas (dibujar el mini mapa).
 */
export function desplazamientoMetros(
  latRef: number, lngRef: number, lat: number, lng: number,
): { x: number; y: number } {
  const metrosPorGradoLat = 110_540;
  const metrosPorGradoLng = 111_320 * Math.cos(aRadianes(latRef));
  return {
    x: (lng - lngRef) * metrosPorGradoLng,
    y: (lat - latRef) * metrosPorGradoLat,
  };
}

/**
 * Rumbo (dirección) desde el punto 1 hacia el punto 2, en grados:
 * 0° = Norte, 90° = Este, 180° = Sur, 270° = Oeste.
 * Es el ángulo hacia donde tienes que mirar para ir en línea recta al salón.
 */
export function rumboGrados(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const φ1 = aRadianes(lat1);
  const φ2 = aRadianes(lat2);
  const Δλ = aRadianes(lng2 - lng1);

  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);

  return normalizarGrados((Math.atan2(y, x) * 180) / Math.PI);
}

/** Lleva cualquier ángulo al rango 0–360. Ej: -90 -> 270, 370 -> 10 */
export function normalizarGrados(grados: number): number {
  return ((grados % 360) + 360) % 360;
}

/** 0 -> "N", 45 -> "NE", 200 -> "S"... */
export function puntoCardinal(grados: number): string {
  const puntos = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
  return puntos[Math.round(normalizarGrados(grados) / 45) % 8];
}

/** 850 -> "850 m"   |   2350 -> "2.35 km" */
export function formatearDistancia(metros: number): string {
  if (metros < 1000) {
    return `${Math.round(metros)} m`;
  }
  return `${(metros / 1000).toFixed(2)} km`;
}
