package com.nanosweb.ferreteria.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class VariacionRequest {

    private Long id; // null = nueva variación; presente = actualizar existente

    @NotBlank(message = "El nombre de la variación es obligatorio")
    @Size(max = 150)
    private String nombre;

    @NotNull(message = "El precio minorista de la variación es obligatorio")
    @DecimalMin(value = "0.01", message = "El precio debe ser mayor a 0")
    private BigDecimal precioMinorista;

    @DecimalMin(value = "0.01", message = "El precio mayorista debe ser mayor a 0")
    private BigDecimal precioMayorista;

    @Min(value = 0, message = "El stock no puede ser negativo")
    private Integer stock = 0;

    @Size(max = 50)
    private String sku;

    private Boolean activo = true;

    private Integer orden = 0;
}
