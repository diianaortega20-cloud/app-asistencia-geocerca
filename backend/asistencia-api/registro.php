<?php
// ============================================================
//  POST /registro.php  (crea una cuenta de ALUMNO)
//  Body: { "matricula": "A002", "nombre": "Ana López", "password": "secreta1" }
// ============================================================

require_once __DIR__ . '/includes/cors.php';
require_once __DIR__ . '/includes/db.php';

permitirMetodos(['POST']);

$datos = leerJson();
requerirCampos($datos, ['matricula', 'nombre', 'password']);

$matricula = strtoupper(trim($datos['matricula']));
$nombre    = trim($datos['nombre']);
$password  = (string) $datos['password'];

if (!preg_match('/^[A-Z0-9]{3,20}$/', $matricula)) {
    responder(422, ['ok' => false, 'mensaje' => 'La matrícula solo puede tener letras y números (3 a 20).']);
}
if (mb_strlen($password) < 6) {
    responder(422, ['ok' => false, 'mensaje' => 'La contraseña debe tener al menos 6 caracteres.']);
}

$existe = conexion()->prepare('SELECT id FROM usuarios WHERE matricula = ?');
$existe->execute([$matricula]);
if ($existe->fetch()) {
    responder(409, ['ok' => false, 'mensaje' => 'Esa matrícula ya está registrada.']);
}

$stmt = conexion()->prepare(
    "INSERT INTO usuarios (matricula, nombre, password_hash, rol) VALUES (?, ?, ?, 'alumno')"
);
$stmt->execute([$matricula, $nombre, password_hash($password, PASSWORD_BCRYPT)]);

responder(201, ['ok' => true, 'mensaje' => 'Cuenta creada. Ya puedes iniciar sesión.']);
