<?php
// ============================================================
//  Autenticación por token (Authorization: Bearer <token>)
// ============================================================

require_once __DIR__ . '/db.php';

/** Obtiene el token del encabezado Authorization (compatible con Apache/XAMPP). */
function obtenerToken(): ?string
{
    $encabezado = $_SERVER['HTTP_AUTHORIZATION']
        ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION']
        ?? '';

    if ($encabezado === '' && function_exists('getallheaders')) {
        foreach (getallheaders() as $nombre => $valor) {
            if (strtolower($nombre) === 'authorization') {
                $encabezado = $valor;
                break;
            }
        }
    }

    if (preg_match('/Bearer\s+([a-f0-9]{64})/i', $encabezado, $m)) {
        return $m[1];
    }
    return null;
}

/** Devuelve el usuario autenticado o responde 401. */
function usuarioActual(): array
{
    $token = obtenerToken();
    if ($token === null) {
        responder(401, ['ok' => false, 'mensaje' => 'Falta iniciar sesión.']);
    }

    $stmt = conexion()->prepare(
        'SELECT id, matricula, nombre, rol FROM usuarios
         WHERE token = ? AND token_expira > NOW()'
    );
    $stmt->execute([$token]);
    $usuario = $stmt->fetch();

    if (!$usuario) {
        responder(401, ['ok' => false, 'mensaje' => 'Tu sesión expiró. Inicia sesión de nuevo.']);
    }

    $usuario['id'] = (int) $usuario['id'];
    return $usuario;
}

/** Exige que el usuario tenga cierto rol. */
function requerirRol(array $usuario, string $rol): void
{
    if ($usuario['rol'] !== $rol) {
        responder(403, ['ok' => false, 'mensaje' => 'No tienes permiso para esta acción.']);
    }
}
