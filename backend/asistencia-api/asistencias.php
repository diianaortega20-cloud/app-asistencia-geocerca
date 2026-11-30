<?php
// ============================================================
//  GET  /asistencias.php  -> alumno: sus asistencias | profesor: todas
//  POST /asistencias.php  -> registra asistencia (solo alumno)
//       Body: { "salon_id": 1, "latitud": 19.43, "longitud": -99.13, "precision_metros": 12.5 }
//
//  IMPORTANTE: el servidor vuelve a calcular la distancia.
//  Aunque alguien mande la petición a mano (Postman), si está fuera
//  del radio, la asistencia se rechaza.
// ============================================================

require_once __DIR__ . '/includes/cors.php';
require_once __DIR__ . '/includes/auth.php';
require_once __DIR__ . '/includes/geo.php';

$metodo  = permitirMetodos(['GET', 'POST']);
$usuario = usuarioActual();

if ($metodo === 'GET') {
    $sql = 'SELECT a.id, a.fecha, a.registrado_en, a.distancia_metros, a.precision_metros,
                   s.nombre AS salon, u.nombre AS alumno, u.matricula
            FROM asistencias a
            JOIN salones  s ON s.id = a.salon_id
            JOIN usuarios u ON u.id = a.usuario_id';

    if ($usuario['rol'] === 'profesor') {
        $stmt = conexion()->query($sql . ' ORDER BY a.registrado_en DESC LIMIT 200');
    } else {
        $stmt = conexion()->prepare($sql . ' WHERE a.usuario_id = ? ORDER BY a.registrado_en DESC');
        $stmt->execute([$usuario['id']]);
    }

    $asistencias = array_map(fn($a) => [
        'id'               => (int) $a['id'],
        'fecha'            => $a['fecha'],
        'registrado_en'    => $a['registrado_en'],
        'salon'            => $a['salon'],
        'alumno'           => $a['alumno'],
        'matricula'        => $a['matricula'],
        'distancia_metros' => (float) $a['distancia_metros'],
        'precision_metros' => $a['precision_metros'] !== null ? (float) $a['precision_metros'] : null,
    ], $stmt->fetchAll());

    responder(200, ['ok' => true, 'asistencias' => $asistencias]);
}

// ---------- POST: registrar asistencia ----------
requerirRol($usuario, 'alumno');

$datos = leerJson();
requerirCampos($datos, ['salon_id', 'latitud', 'longitud']);

if (!coordenadasValidas($datos['latitud'], $datos['longitud'])) {
    responder(422, ['ok' => false, 'mensaje' => 'Coordenadas inválidas.']);
}

$lat       = (float) $datos['latitud'];
$lng       = (float) $datos['longitud'];
$precision = isset($datos['precision_metros']) && is_numeric($datos['precision_metros'])
    ? (float) $datos['precision_metros']
    : null;

if ($precision !== null && $precision > PRECISION_MAXIMA_METROS) {
    responder(422, [
        'ok'      => false,
        'mensaje' => 'La señal GPS es muy imprecisa (±' . round($precision) . ' m). Sal a un lugar abierto e intenta de nuevo.',
    ]);
}

$stmt = conexion()->prepare('SELECT id, nombre, latitud, longitud, radio_metros FROM salones WHERE id = ?');
$stmt->execute([(int) $datos['salon_id']]);
$salon = $stmt->fetch();

if (!$salon) {
    responder(404, ['ok' => false, 'mensaje' => 'El salón no existe.']);
}

$distancia = distanciaMetros($lat, $lng, (float) $salon['latitud'], (float) $salon['longitud']);

if ($distancia > (int) $salon['radio_metros']) {
    responder(403, [
        'ok'               => false,
        'mensaje'          => 'Estás fuera del área del salón.',
        'distancia_metros' => round($distancia, 1),
        'radio_metros'     => (int) $salon['radio_metros'],
    ]);
}

try {
    $ins = conexion()->prepare(
        'INSERT INTO asistencias (usuario_id, salon_id, latitud, longitud, precision_metros, distancia_metros, fecha)
         VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    $ins->execute([$usuario['id'], $salon['id'], $lat, $lng, $precision, round($distancia, 2), date('Y-m-d')]);
} catch (PDOException $e) {
    // 23000 = violación de la llave única (ya registró hoy en este salón)
    if ($e->getCode() === '23000') {
        responder(409, ['ok' => false, 'mensaje' => 'Ya registraste tu asistencia hoy en este salón.']);
    }
    responder(500, ['ok' => false, 'mensaje' => 'Error al guardar la asistencia.']);
}

responder(201, [
    'ok'               => true,
    'mensaje'          => '¡Asistencia registrada en ' . $salon['nombre'] . '!',
    'distancia_metros' => round($distancia, 1),
]);
