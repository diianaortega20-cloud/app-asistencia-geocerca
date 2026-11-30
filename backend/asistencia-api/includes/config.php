<?php
// ============================================================
//  Configuración general de la API
// ============================================================

// Datos de MySQL en XAMPP (por defecto: usuario root sin contraseña)
const DB_HOST = 'localhost';
const DB_NAME = 'asistencia_geocerca';
const DB_USER = 'root';
const DB_PASS = '';

// Duración del token de sesión (en horas)
const TOKEN_HORAS = 12;

// Si el GPS reporta una precisión peor que esto (metros), no se acepta el registro
const PRECISION_MAXIMA_METROS = 150;

// Zona horaria para la fecha de asistencia
date_default_timezone_set('America/Mexico_City');
