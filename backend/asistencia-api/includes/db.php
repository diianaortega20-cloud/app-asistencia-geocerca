<?php
// ============================================================
//  Conexión a MySQL con PDO
// ============================================================

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/respuesta.php';

function conexion(): PDO
{
    static $pdo = null;
    if ($pdo !== null) {
        return $pdo;
    }

    try {
        $pdo = new PDO(
            'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4',
            DB_USER,
            DB_PASS,
            [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ]
        );
    } catch (PDOException $e) {
        responder(500, ['ok' => false, 'mensaje' => 'No se pudo conectar a la base de datos. ¿Está encendido MySQL en XAMPP?']);
    }

    return $pdo;
}
