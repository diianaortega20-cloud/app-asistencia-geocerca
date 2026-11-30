-- ============================================================
--  Base de datos: asistencia_geocerca
--  Importar en phpMyAdmin (XAMPP): pestaña "Importar" > elegir este archivo
-- ============================================================

DROP DATABASE IF EXISTS asistencia_geocerca;
CREATE DATABASE asistencia_geocerca
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE asistencia_geocerca;

-- ------------------------------------------------------------
-- Usuarios (alumnos y profesores)
-- ------------------------------------------------------------
CREATE TABLE usuarios (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  matricula      VARCHAR(20)  NOT NULL UNIQUE,
  nombre         VARCHAR(100) NOT NULL,
  password_hash  VARCHAR(255) NOT NULL,
  rol            ENUM('alumno', 'profesor') NOT NULL DEFAULT 'alumno',
  token          VARCHAR(64)  NULL UNIQUE,
  token_expira   DATETIME     NULL,
  creado_en      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Salones (centro de la geocerca + radio permitido)
-- ------------------------------------------------------------
CREATE TABLE salones (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nombre        VARCHAR(100)   NOT NULL,
  latitud       DECIMAL(10, 7) NOT NULL,
  longitud      DECIMAL(10, 7) NOT NULL,
  radio_metros  INT            NOT NULL DEFAULT 100,
  creado_por    INT            NOT NULL,
  creado_en     TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_salon_usuario FOREIGN KEY (creado_por) REFERENCES usuarios(id),
  CONSTRAINT chk_radio CHECK (radio_metros BETWEEN 10 AND 1000)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Asistencias (una por alumno, por salón, por día)
-- ------------------------------------------------------------
CREATE TABLE asistencias (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id        INT            NOT NULL,
  salon_id          INT            NOT NULL,
  latitud           DECIMAL(10, 7) NOT NULL,
  longitud          DECIMAL(10, 7) NOT NULL,
  precision_metros  DECIMAL(8, 2)  NULL,
  distancia_metros  DECIMAL(8, 2)  NOT NULL,
  fecha             DATE           NOT NULL,
  registrado_en     TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_asis_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  CONSTRAINT fk_asis_salon   FOREIGN KEY (salon_id)   REFERENCES salones(id)  ON DELETE CASCADE,
  CONSTRAINT uq_asistencia_dia UNIQUE (usuario_id, salon_id, fecha)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Datos de prueba
--   Profesor: PROF001 / profe123
--   Alumno:   A001    / alumno123
-- ------------------------------------------------------------
INSERT INTO usuarios (matricula, nombre, password_hash, rol) VALUES
('PROF001', 'Profesor Demo', '$2y$10$Dy6moprFsGocDqflIyQEZ.tj6YaciID7xgfttDyopkTQqvOnZfSLW', 'profesor'),
('A001',    'Alumno Demo',   '$2y$10$UpGY9L4u4/zELhmGdcAQROipaJzhp1dx2w9UY/uzKkYS5WH.WC35i', 'alumno');

-- Salón de ejemplo (Zócalo, CDMX). Crea el tuyo desde la app con "Nuevo salón".
INSERT INTO salones (nombre, latitud, longitud, radio_metros, creado_por) VALUES
('Salón de ejemplo (Zócalo CDMX)', 19.4326077, -99.1332080, 100, 1);
