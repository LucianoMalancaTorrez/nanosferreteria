-- =====================================================
-- NANOSWEB Ferretería - Schema Inicial (PostgreSQL)
-- =====================================================

CREATE TABLE IF NOT EXISTS categorias (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    slug VARCHAR(120) NOT NULL UNIQUE,
    descripcion VARCHAR(500),
    imagen_url VARCHAR(500),
    categoria_padre_id BIGINT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_categoria_padre FOREIGN KEY (categoria_padre_id) REFERENCES categorias(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS productos (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(200) NOT NULL,
    slug VARCHAR(220) NOT NULL UNIQUE,
    descripcion TEXT,
    categoria_id BIGINT NOT NULL,
    precio_minorista DECIMAL(12,2) NOT NULL,
    precio_mayorista DECIMAL(12,2),
    cantidad_minima_mayorista INT DEFAULT 10,
    stock INT NOT NULL DEFAULT 0,
    sku VARCHAR(50),
    marca VARCHAR(100),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    destacado BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_producto_categoria FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS idx_producto_slug ON productos(slug);
CREATE INDEX IF NOT EXISTS idx_producto_categoria ON productos(categoria_id);
CREATE INDEX IF NOT EXISTS idx_producto_activo ON productos(activo);
CREATE INDEX IF NOT EXISTS idx_producto_destacado ON productos(destacado);
CREATE INDEX IF NOT EXISTS idx_producto_marca ON productos(marca);

CREATE TABLE IF NOT EXISTS imagenes_producto (
    id BIGSERIAL PRIMARY KEY,
    producto_id BIGINT NOT NULL,
    url VARCHAR(500) NOT NULL,
    alt_text VARCHAR(200),
    orden INT NOT NULL DEFAULT 0,
    principal BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_imagen_producto FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_imagen_producto ON imagenes_producto(producto_id);

CREATE TABLE IF NOT EXISTS usuarios (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100),
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    telefono VARCHAR(30),
    empresa VARCHAR(150),
    cuit VARCHAR(20),
    rol VARCHAR(20) NOT NULL DEFAULT 'CLIENTE' CHECK (rol IN ('ADMIN', 'MAYORISTA', 'CLIENTE')),
    aprobado BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_usuario_email ON usuarios(email);
CREATE INDEX IF NOT EXISTS idx_usuario_rol ON usuarios(rol);

CREATE TABLE IF NOT EXISTS banners (
    id BIGSERIAL PRIMARY KEY,
    titulo VARCHAR(150),
    subtitulo VARCHAR(300),
    imagen_url VARCHAR(500) NOT NULL,
    link VARCHAR(500),
    orden INT NOT NULL DEFAULT 0,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_inicio DATE,
    fecha_fin DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_banner_activo ON banners(activo);
CREATE INDEX IF NOT EXISTS idx_banner_orden ON banners(orden);

CREATE TABLE IF NOT EXISTS blog_posts (
    id BIGSERIAL PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    slug VARCHAR(220) NOT NULL UNIQUE,
    contenido TEXT NOT NULL,
    imagen_url VARCHAR(500),
    meta_description VARCHAR(300),
    publicado BOOLEAN NOT NULL DEFAULT FALSE,
    autor_id BIGINT,
    published_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_blog_autor FOREIGN KEY (autor_id) REFERENCES usuarios(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS idx_blog_slug ON blog_posts(slug);
CREATE INDEX IF NOT EXISTS idx_blog_publicado ON blog_posts(publicado);

CREATE TABLE IF NOT EXISTS sucursales (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    direccion VARCHAR(300) NOT NULL,
    telefono VARCHAR(30),
    whatsapp VARCHAR(30),
    horarios VARCHAR(500),
    google_maps_url VARCHAR(1000),
    latitud DECIMAL(10,7),
    longitud DECIMAL(10,7),
    principal BOOLEAN NOT NULL DEFAULT FALSE
);
