<?php
// ============================================================
//  Utilidades para leer y responder JSON
// ============================================================

/** Envía una respuesta JSON con su código HTTP y termina el script. */
function responder(int $codigo, array $datos): void
{
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

/** Lee el cuerpo JSON de la petición como arreglo. */
function leerJson(): array
{
    $cuerpo = file_get_contents('php://input');
    $datos  = json_decode($cuerpo ?: '{}', true);

    if (!is_array($datos)) {
        responder(400, ['ok' => false, 'mensaje' => 'El cuerpo de la petición debe ser JSON válido.']);
    }
    return $datos;
}

/** Valida que existan los campos requeridos (no vacíos). */
function requerirCampos(array $datos, array $campos): void
{
    $faltantes = [];
    foreach ($campos as $campo) {
        if (!isset($datos[$campo]) || (is_string($datos[$campo]) && trim($datos[$campo]) === '')) {
            $faltantes[] = $campo;
        }
    }
    if ($faltantes) {
        responder(422, ['ok' => false, 'mensaje' => 'Faltan campos: ' . implode(', ', $faltantes)]);
    }
}

/** Solo permite los métodos HTTP indicados. */
function permitirMetodos(array $metodos): string
{
    $metodo = $_SERVER['REQUEST_METHOD'];
    if (!in_array($metodo, $metodos, true)) {
        responder(405, ['ok' => false, 'mensaje' => "Método $metodo no permitido."]);
    }
    return $metodo;
}
