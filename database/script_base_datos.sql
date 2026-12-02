-- =====================================================================================
--  Sistema de gestión de inventario asistido con IA – Minimarket "La Esquina"
--  Script de base de datos (MySQL 8.x) – Proyecto Final, Desarrollo Web Integrado
--
--  Crea la base de datos "laesquina", sus 5 tablas y los datos de prueba.
--  La estructura es la misma que genera Hibernate a partir de las entidades JPA
--  (model/*.java), por lo que el backend puede arrancar sobre ella sin cambios
--  (spring.jpa.hibernate.ddl-auto=update solo agregaría lo que faltara).
--
--  Uso (MySQL Workbench o consola):
--      mysql -u root -p < script_base_datos.sql
--
--  ATENCIÓN: el script ELIMINA la base de datos "laesquina" si ya existe y la crea de nuevo.
--
--  Usuarios de prueba (contraseñas de PRUEBA, documentadas en el README; se guardan
--  cifradas con BCrypt, nunca en texto plano):
--      admin    / Admin2026!     -> ROLE_ADMIN
--      operador / Operador2026!  -> ROLE_OPERADOR
-- =====================================================================================

DROP DATABASE IF EXISTS laesquina;
CREATE DATABASE laesquina CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE laesquina;

-- -------------------------------------------------------------------------------------
-- Tabla rol  (entidad Rol)
-- -------------------------------------------------------------------------------------
CREATE TABLE rol (
    id      BIGINT       NOT NULL AUTO_INCREMENT,
    nombre  VARCHAR(30)  NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_rol_nombre UNIQUE (nombre)
) ENGINE = InnoDB;

-- -------------------------------------------------------------------------------------
-- Tabla usuario  (entidad Usuario) – la contraseña es un hash BCrypt de 60 caracteres
-- -------------------------------------------------------------------------------------
CREATE TABLE usuario (
    id         BIGINT        NOT NULL AUTO_INCREMENT,
    username   VARCHAR(50)   NOT NULL,
    password   VARCHAR(100)  NOT NULL,
    nombre     VARCHAR(80),
    apellidos  VARCHAR(80),
    foto       VARCHAR(150),
    activo     BIT           NOT NULL DEFAULT 1,
    id_rol     BIGINT        NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_usuario_username UNIQUE (username),
    CONSTRAINT fk_usuario_rol FOREIGN KEY (id_rol) REFERENCES rol (id)
) ENGINE = InnoDB;

-- -------------------------------------------------------------------------------------
-- Tabla categoria  (entidad Categoria)
-- -------------------------------------------------------------------------------------
CREATE TABLE categoria (
    id      BIGINT       NOT NULL AUTO_INCREMENT,
    nombre  VARCHAR(60)  NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_categoria_nombre UNIQUE (nombre)
) ENGINE = InnoDB;

-- -------------------------------------------------------------------------------------
-- Tabla producto  (entidad Producto) – una categoría agrupa muchos productos
-- -------------------------------------------------------------------------------------
CREATE TABLE producto (
    id                 BIGINT        NOT NULL AUTO_INCREMENT,
    nombre             VARCHAR(100)  NOT NULL,
    precio             DOUBLE        NOT NULL,
    stock              INT           NOT NULL,
    stock_minimo       INT           NOT NULL,
    fecha_vencimiento  DATE,
    ubicacion          VARCHAR(60),
    id_categoria       BIGINT        NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_producto_categoria FOREIGN KEY (id_categoria) REFERENCES categoria (id)
) ENGINE = InnoDB;

-- -------------------------------------------------------------------------------------
-- Tabla movimiento_inventario  (entidad MovimientoInventario) – historial de entradas y salidas
-- registrado_por: usuario que registró el movimiento (auditoría, Proyecto Final)
-- -------------------------------------------------------------------------------------
CREATE TABLE movimiento_inventario (
    id              BIGINT                     NOT NULL AUTO_INCREMENT,
    tipo            ENUM ('ENTRADA', 'SALIDA') NOT NULL,
    cantidad        INT                        NOT NULL,
    fecha           DATETIME(6)                NOT NULL,
    registrado_por  VARCHAR(50),
    id_producto     BIGINT                     NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_movimiento_producto FOREIGN KEY (id_producto) REFERENCES producto (id)
) ENGINE = InnoDB;

-- =====================================================================================
-- Datos de prueba
-- =====================================================================================

INSERT INTO rol (id, nombre) VALUES
    (1, 'ROLE_ADMIN'),
    (2, 'ROLE_OPERADOR');

INSERT INTO usuario (username, password, nombre, apellidos, activo, id_rol) VALUES
    ('admin',    '$2a$10$ZCQRVbyjZFDAvUBOo31BU.u5Nsju7euJ4IK6fmy4xeV8GyzgUisne', 'Administrador', 'Sistema', 1, 1),
    ('operador', '$2a$10$.DnTBzcV3k.VZGXHDQGCO.BfekiGlx2rIto/TDyT8b3scMoVydrgm', 'Operador',      'Sistema', 1, 2);

INSERT INTO categoria (id, nombre) VALUES
    (1, 'Abarrotes'),
    (2, 'Bebidas'),
    (3, 'Lacteos');

-- Las fechas de vencimiento son relativas a la fecha en que se ejecuta el script,
-- para que las alertas de "próximos a vencer" siempre tengan casos que mostrar.
INSERT INTO producto (id, nombre, precio, stock, stock_minimo, fecha_vencimiento, ubicacion, id_categoria) VALUES
    (1, 'Arroz Costeño 1kg',   4.50, 30, 10, CURDATE() + INTERVAL 8 MONTH,  'Pasillo 1 - Estante A',     1),
    (2, 'Aceite Primor 1L',    9.90,  8, 10, CURDATE() + INTERVAL 6 MONTH,  'Pasillo 1 - Estante B',     1),
    (3, 'Leche Gloria 400g',   3.80, 25, 12, CURDATE() + INTERVAL 12 DAY,   'Pasillo 3 - Estante A',     3),
    (4, 'Coca Cola 500ml',     2.50,  5, 15, CURDATE() + INTERVAL 25 DAY,   'Pasillo 2 - Refrigeradora', 2),
    (5, 'Fideos Don Vittorio', 3.20, 40, 10, CURDATE() + INTERVAL 10 MONTH, 'Pasillo 1 - Estante C',     1),
    (6, 'Agua San Luis 625ml', 1.50, 60, 20, CURDATE() + INTERVAL 12 MONTH, 'Pasillo 2 - Estante A',     2);

-- Movimientos de ejemplo. El stock de la tabla producto YA refleja estos movimientos
-- (en la aplicación, cada movimiento actualiza el stock dentro de una transacción).
INSERT INTO movimiento_inventario (tipo, cantidad, fecha, registrado_por, id_producto) VALUES
    ('ENTRADA', 20, NOW() - INTERVAL 6 DAY, 'admin',    1),
    ('ENTRADA', 24, NOW() - INTERVAL 5 DAY, 'admin',    6),
    ('SALIDA',   6, NOW() - INTERVAL 4 DAY, 'operador', 4),
    ('SALIDA',   4, NOW() - INTERVAL 3 DAY, 'operador', 2),
    ('ENTRADA', 12, NOW() - INTERVAL 2 DAY, 'admin',    3),
    ('SALIDA',  10, NOW() - INTERVAL 1 DAY, 'operador', 6);

-- =====================================================================================
-- Verificación rápida
-- =====================================================================================
SELECT 'rol' AS tabla, COUNT(*) AS registros FROM rol
UNION ALL SELECT 'usuario', COUNT(*) FROM usuario
UNION ALL SELECT 'categoria', COUNT(*) FROM categoria
UNION ALL SELECT 'producto', COUNT(*) FROM producto
UNION ALL SELECT 'movimiento_inventario', COUNT(*) FROM movimiento_inventario;
