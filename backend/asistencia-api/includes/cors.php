<?php
// ============================================================
//  CORS: permite que la app (ionic serve o el celular) llame a la API
// ============================================================

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

// El navegador manda primero una petición OPTIONS ("preflight"); respondemos vacío
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}
