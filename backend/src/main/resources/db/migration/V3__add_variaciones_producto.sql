-- =====================================================
-- NANOSWEB Ferretería - Variaciones de Producto (PostgreSQL)
-- =====================================================

CREATE TABLE IF NOT EXISTS variaciones_producto (
    id BIGSERIAL PRIMARY KEY,
    producto_id BIGINT NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    precio_minorista DECIMAL(12,2) NOT NULL,
    precio_mayorista DECIMAL(12,2),
    stock INT NOT NULL DEFAULT 0,
    sku VARCHAR(50),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    orden INT NOT NULL DEFAULT 0,
    CONSTRAINT fk_variacion_producto FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_variacion_producto ON variaciones_producto(producto_id);
CREATE INDEX IF NOT EXISTS idx_variacion_activo ON variaciones_producto(activo);
