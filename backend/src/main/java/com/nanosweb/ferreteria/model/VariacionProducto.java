package com.nanosweb.ferreteria.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "variaciones_producto")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class VariacionProducto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "producto_id", nullable = false)
    @JsonIgnore
    private Producto producto;

    /** Descripción de la variación: "1 Litro", "4 Litros", "Rojo Oxido", "5 Metros", etc. */
    @Column(nullable = false, length = 150)
    private String nombre;

    @Column(name = "precio_minorista", nullable = false, precision = 12, scale = 2)
    private BigDecimal precioMinorista;

    @Column(name = "precio_mayorista", precision = 12, scale = 2)
    private BigDecimal precioMayorista;

    @Column(nullable = false)
    @Builder.Default
    private Integer stock = 0;

    @Column(length = 50)
    private String sku;

    @Column(nullable = false)
    @Builder.Default
    private Boolean activo = true;

    @Column(nullable = false)
    @Builder.Default
    private Integer orden = 0;
}
