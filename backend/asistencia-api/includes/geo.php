<?php
// ============================================================
//  Cálculo de distancia entre dos coordenadas (fórmula de Haversine)
//  Es la misma fórmula que usa la app, para validar también en el servidor.
// ============================================================

const RADIO_TIERRA_METROS = 6371000;

function distanciaMetros(float $lat1, float $lng1, float $lat2, float $lng2): float
{
    $dLat = deg2rad($lat2 - $lat1);
    $dLng = deg2rad($lng2 - $lng1);

    $a = sin($dLat / 2) ** 2
       + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * sin($dLng / 2) ** 2;

    return RADIO_TIERRA_METROS * 2 * atan2(sqrt($a), sqrt(1 - $a));
}

/** Valida que latitud y longitud sean números dentro de rango. */
function coordenadasValidas($lat, $lng): bool
{
    return is_numeric($lat) && is_numeric($lng)
        && $lat >= -90 && $lat <= 90
        && $lng >= -180 && $lng <= 180;
}
