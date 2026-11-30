<?php
// ============================================================
//  POST /login.php
//  Body: { "matricula": "A001", "password": "alumno123" }
// ============================================================

require_once __DIR__ . '/includes/cors.php';
require_once __DIR__ . '/includes/db.php';

permitirMetodos(['POST']);

$datos = leerJson();
requerirCampos($datos, ['matricula', 'password']);

$matricula = strtoupper(trim($datos['matricula']));

$stmt = conexion()->prepare('SELECT id, matricula, nombre, rol, password_hash FROM usuarios WHERE matricula = ?');
$stmt->execute([$matricula]);
$usuario = $stmt->fetch();

if (!$usuario || !password_verify($datos['password'], $usuario['password_hash'])) {
    responder(401, ['ok' => false, 'mensaje' => 'Matrícula o contraseña incorrectas.']);
}

// Generamos un token nuevo en cada inicio de sesión
$token  = bin2hex(random_bytes(32));
$expira = date('Y-m-d H:i:s', time() + TOKEN_HORAS * 3600);

$upd = conexion()->prepare('UPDATE usuarios SET token = ?, token_expira = ? WHERE id = ?');
$upd->execute([$token, $expira, $usuario['id']]);

responder(200, [
    'ok'      => true,
    'token'   => $token,
    'usuario' => [
        'id'        => (int) $usuario['id'],
        'matricula' => $usuario['matricula'],
        'nombre'    => $usuario['nombre'],
        'rol'       => $usuario['rol'],
    ],
]);
