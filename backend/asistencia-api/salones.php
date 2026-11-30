<?php
// ============================================================
//  GET  /salones.php   -> lista de salones (cualquier usuario con sesión)
//  POST /salones.php   -> crea un salón (solo profesor)
//       Body: { "nombre": "Lab 3", "latitud": 19.43, "longitud": -99.13, "radio_metros": 100 }
// ============================================================

require_once __DIR__ . '/includes/cors.php';
require_once __DIR__ . '/includes/auth.php';
require_once __DIR__ . '/includes/geo.php';

$metodo  = permitirMetodos(['GET', 'POST']);
$usuario = usuarioActual();

if ($metodo === 'GET') {
    $filas = conexion()->query(
        'SELECT id, nombre, latitud, longitud, radio_metros FROM salones ORDER BY nombre'
    )->fetchAll();

    // PDO regresa DECIMAL como texto; los convertimos a número para el JSON
    $salones = array_map(fn($s) => [
        'id'           => (int) $s['id'],
        'nombre'       => $s['nombre'],
        'latitud'      => (float) $s['latitud'],
        'longitud'     => (float) $s['longitud'],
        'radio_metros' => (int) $s['radio_metros'],
    ], $filas);

    responder(200, ['ok' => true, 'salones' => $salones]);
}

// ---------- POST: crear salón ----------
requerirRol($usuario, 'profesor');

$datos = leerJson();
requerirCampos($datos, ['nombre', 'latitud', 'longitud', 'radio_metros']);

if (!coordenadasValidas($datos['latitud'], $datos['longitud'])) {
    responder(422, ['ok' => false, 'mensaje' => 'Coordenadas inválidas.']);
}

$radio = (int) $datos['radio_metros'];
if ($radio < 10 || $radio > 1000) {
    responder(422, ['ok' => false, 'mensaje' => 'El radio debe estar entre 10 y 1000 metros.']);
}

$stmt = conexion()->prepare(
    'INSERT INTO salones (nombre, latitud, longitud, radio_metros, creado_por) VALUES (?, ?, ?, ?, ?)'
);
$stmt->execute([
    trim($datos['nombre']),
    (float) $datos['latitud'],
    (float) $datos['longitud'],
    $radio,
    $usuario['id'],
]);

responder(201, [
    'ok'       => true,
    'mensaje'  => 'Salón creado.',
    'salon_id' => (int) conexion()->lastInsertId(),
]);
