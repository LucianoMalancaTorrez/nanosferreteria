package com.nanosweb.ferreteria.service;

import com.nanosweb.ferreteria.dto.request.ProductoRequest;
import com.nanosweb.ferreteria.dto.request.VariacionRequest;
import com.nanosweb.ferreteria.dto.response.PageResponse;
import com.nanosweb.ferreteria.dto.response.ProductoResponse;
import com.nanosweb.ferreteria.exception.ResourceNotFoundException;
import com.nanosweb.ferreteria.model.Categoria;
import com.nanosweb.ferreteria.model.ImagenProducto;
import com.nanosweb.ferreteria.model.Producto;
import com.nanosweb.ferreteria.model.VariacionProducto;
import com.nanosweb.ferreteria.repository.CategoriaRepository;
import com.nanosweb.ferreteria.repository.ProductoRepository;
import com.nanosweb.ferreteria.repository.ImagenProductoRepository;
import com.nanosweb.ferreteria.repository.VariacionProductoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.text.Normalizer;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProductoService {

    private final ProductoRepository productoRepository;
    private final CategoriaRepository categoriaRepository;
    private final ImagenProductoRepository imagenProductoRepository;
    private final VariacionProductoRepository variacionProductoRepository;
    private final ImagenService imagenService;

    public PageResponse<ProductoResponse> findAll(Long categoriaId, String marca,
                                                   BigDecimal precioMin, BigDecimal precioMax,
                                                   Boolean disponible, int page, int size, String sort) {
        Sort sorting = parseSort(sort);
        Pageable pageable = PageRequest.of(page, size, sorting);

        Page<Producto> productos = productoRepository.findWithFilters(
                categoriaId, marca, precioMin, precioMax, disponible, pageable);

        List<ProductoResponse> content = productos.getContent().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());

        return PageResponse.<ProductoResponse>builder()
                .content(content)
                .page(productos.getNumber())
                .size(productos.getSize())
                .totalElements(productos.getTotalElements())
                .totalPages(productos.getTotalPages())
                .first(productos.isFirst())
                .last(productos.isLast())
                .build();
    }

    public ProductoResponse findBySlug(String slug) {
        Producto producto = productoRepository.findBySlugWithImages(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Producto", "slug", slug));
        return toResponse(producto);
    }

    public ProductoResponse findById(Long id) {
        Producto producto = productoRepository.findByIdWithImages(id)
                .orElseThrow(() -> new ResourceNotFoundException("Producto", "id", id));
        return toResponse(producto);
    }

    public List<ProductoResponse> findDestacados() {
        return productoRepository.findDestacadosWithImages()
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public PageResponse<ProductoResponse> search(String query, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Producto> productos = productoRepository.search(query, pageable);

        List<ProductoResponse> content = productos.getContent().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());

        return PageResponse.<ProductoResponse>builder()
                .content(content)
                .page(productos.getNumber())
                .size(productos.getSize())
                .totalElements(productos.getTotalElements())
                .totalPages(productos.getTotalPages())
                .first(productos.isFirst())
                .last(productos.isLast())
                .build();
    }

    public List<String> findAllMarcas() {
        return productoRepository.findAllMarcas();
    }

    public List<ProductoResponse> findRelacionados(String slug, int limit) {
        Producto producto = productoRepository.findBySlugWithImages(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Producto", "slug", slug));

        return productoRepository.findRelacionadosWithImages(
                        producto.getCategoria().getId(), producto.getId(), PageRequest.of(0, limit))
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public ProductoResponse create(ProductoRequest request) {
        Categoria categoria = categoriaRepository.findById(request.getCategoriaId())
                .orElseThrow(() -> new ResourceNotFoundException("Categoría", "id", request.getCategoriaId()));

        Producto producto = Producto.builder()
                .nombre(request.getNombre())
                .slug(generateSlug(request.getNombre()))
                .descripcion(request.getDescripcion())
                .categoria(categoria)
                .precioMinorista(request.getPrecioMinorista())
                .precioMayorista(request.getPrecioMayorista())
                .cantidadMinimaMayorista(request.getCantidadMinimaMayorista())
                .stock(request.getStock())
                .sku(request.getSku())
                .marca(request.getMarca())
                .activo(request.getActivo())
                .destacado(request.getDestacado())
                .build();

        producto = productoRepository.save(producto);

        // Guardar variaciones si se especificaron
        if (request.getVariaciones() != null && !request.getVariaciones().isEmpty()) {
            for (int i = 0; i < request.getVariaciones().size(); i++) {
                VariacionRequest vr = request.getVariaciones().get(i);
                VariacionProducto variacion = VariacionProducto.builder()
                        .nombre(vr.getNombre())
                        .precioMinorista(vr.getPrecioMinorista())
                        .precioMayorista(vr.getPrecioMayorista())
                        .stock(vr.getStock() != null ? vr.getStock() : 0)
                        .sku(vr.getSku())
                        .activo(vr.getActivo() != null ? vr.getActivo() : true)
                        .orden(vr.getOrden() != null ? vr.getOrden() : i)
                        .build();
                producto.addVariacion(variacion);
            }
            variacionProductoRepository.saveAll(producto.getVariaciones());
        }

        return toResponse(producto);
    }

    @Transactional
    public ProductoResponse update(Long id, ProductoRequest request) {
        Producto producto = productoRepository.findByIdWithImages(id)
                .orElseThrow(() -> new ResourceNotFoundException("Producto", "id", id));

        Categoria categoria = categoriaRepository.findById(request.getCategoriaId())
                .orElseThrow(() -> new ResourceNotFoundException("Categoría", "id", request.getCategoriaId()));

        producto.setNombre(request.getNombre());
        producto.setSlug(generateSlug(request.getNombre()));
        producto.setDescripcion(request.getDescripcion());
        producto.setCategoria(categoria);
        producto.setPrecioMinorista(request.getPrecioMinorista());
        producto.setPrecioMayorista(request.getPrecioMayorista());
        producto.setCantidadMinimaMayorista(request.getCantidadMinimaMayorista());
        producto.setStock(request.getStock());
        producto.setSku(request.getSku());
        producto.setMarca(request.getMarca());
        producto.setActivo(request.getActivo());
        producto.setDestacado(request.getDestacado());

        // Actualizar variaciones
        syncVariaciones(producto, request.getVariaciones());

        producto = productoRepository.save(producto);
        return toResponse(producto);
    }

    /**
     * Sincroniza las variaciones del producto:
     * - Variaciones con id existente → se actualizan
     * - Variaciones sin id → se crean como nuevas
     * - Variaciones que ya no están en la lista → se eliminan (orphanRemoval)
     */
    private void syncVariaciones(Producto producto, List<VariacionRequest> varRequests) {
        if (varRequests == null) return;

        // IDs que llegan en la request (solo los que vienen con id, es decir, los existentes)
        Set<Long> idsEnviados = varRequests.stream()
                .filter(vr -> vr.getId() != null)
                .map(VariacionRequest::getId)
                .collect(Collectors.toSet());

        // Eliminar las variaciones que ya no están
        List<VariacionProducto> aEliminar = producto.getVariaciones().stream()
                .filter(v -> !idsEnviados.contains(v.getId()))
                .toList();
        aEliminar.forEach(producto::removeVariacion);

        // Actualizar existentes o agregar nuevas
        Map<Long, VariacionProducto> existentesPorId = producto.getVariaciones().stream()
                .collect(Collectors.toMap(VariacionProducto::getId, v -> v));

        for (int i = 0; i < varRequests.size(); i++) {
            VariacionRequest vr = varRequests.get(i);
            if (vr.getId() != null && existentesPorId.containsKey(vr.getId())) {
                // Actualizar existente
                VariacionProducto existing = existentesPorId.get(vr.getId());
                existing.setNombre(vr.getNombre());
                existing.setPrecioMinorista(vr.getPrecioMinorista());
                existing.setPrecioMayorista(vr.getPrecioMayorista());
                existing.setStock(vr.getStock() != null ? vr.getStock() : 0);
                existing.setSku(vr.getSku());
                existing.setActivo(vr.getActivo() != null ? vr.getActivo() : true);
                existing.setOrden(vr.getOrden() != null ? vr.getOrden() : i);
            } else {
                // Nueva variación
                VariacionProducto nueva = VariacionProducto.builder()
                        .nombre(vr.getNombre())
                        .precioMinorista(vr.getPrecioMinorista())
                        .precioMayorista(vr.getPrecioMayorista())
                        .stock(vr.getStock() != null ? vr.getStock() : 0)
                        .sku(vr.getSku())
                        .activo(vr.getActivo() != null ? vr.getActivo() : true)
                        .orden(vr.getOrden() != null ? vr.getOrden() : i)
                        .build();
                producto.addVariacion(nueva);
            }
        }
    }

    @Transactional
    public void delete(Long id) {
        if (!productoRepository.existsById(id)) {
            throw new ResourceNotFoundException("Producto", "id", id);
        }
        productoRepository.deleteById(id);
    }

    @Transactional
    public void uploadImages(Long id, List<MultipartFile> files) throws IOException {
        Producto producto = productoRepository.findByIdWithImages(id)
                .orElseThrow(() -> new ResourceNotFoundException("Producto", "id", id));

        int currentCount = producto.getImagenes().size();
        for (int i = 0; i < files.size(); i++) {
            String url = imagenService.saveImage(files.get(i), "productos");
            ImagenProducto imagen = ImagenProducto.builder()
                    .producto(producto)
                    .url(url)
                    .altText(producto.getNombre())
                    .orden(currentCount + i)
                    .principal(currentCount == 0 && i == 0)
                    .build();
            imagenProductoRepository.save(imagen);
        }
    }

    @Transactional
    public void deleteImage(Long productoId, Long imgId) throws IOException {
        ImagenProducto imagen = imagenProductoRepository.findById(imgId)
                .orElseThrow(() -> new ResourceNotFoundException("Imagen", "id", imgId));

        imagenService.deleteImage(imagen.getUrl());
        imagenProductoRepository.delete(imagen);
    }

    public long count() {
        return productoRepository.countByActivoTrue();
    }

    // --- Helpers ---

    public ProductoResponse toResponse(Producto p) {
        List<ProductoResponse.ImagenResponse> imagenes = p.getImagenes().stream()
                .map(img -> ProductoResponse.ImagenResponse.builder()
                        .id(img.getId())
                        .url(img.getUrl())
                        .altText(img.getAltText())
                        .orden(img.getOrden())
                        .principal(img.getPrincipal())
                        .build())
                .sorted((a, b) -> a.getOrden().compareTo(b.getOrden()))
                .collect(Collectors.toList());

        List<ProductoResponse.VariacionResponse> variaciones = p.getVariaciones().stream()
                .map(v -> ProductoResponse.VariacionResponse.builder()
                        .id(v.getId())
                        .nombre(v.getNombre())
                        .precioMinorista(v.getPrecioMinorista())
                        .precioMayorista(v.getPrecioMayorista())
                        .stock(v.getStock())
                        .sku(v.getSku())
                        .activo(v.getActivo())
                        .orden(v.getOrden())
                        .build())
                .filter(v -> Boolean.TRUE.equals(v.getActivo()))
                .sorted((a, b) -> a.getOrden().compareTo(b.getOrden()))
                .collect(Collectors.toList());

        return ProductoResponse.builder()
                .id(p.getId())
                .nombre(p.getNombre())
                .slug(p.getSlug())
                .descripcion(p.getDescripcion())
                .categoriaId(p.getCategoria().getId())
                .categoriaNombre(p.getCategoria().getNombre())
                .categoriaSlug(p.getCategoria().getSlug())
                .precioMinorista(p.getPrecioMinorista())
                .precioMayorista(p.getPrecioMayorista())
                .cantidadMinimaMayorista(p.getCantidadMinimaMayorista())
                .stock(p.getStock())
                .sku(p.getSku())
                .marca(p.getMarca())
                .activo(p.getActivo())
                .destacado(p.getDestacado())
                .imagenes(imagenes)
                .variaciones(variaciones)
                .createdAt(p.getCreatedAt())
                .updatedAt(p.getUpdatedAt())
                .build();
    }

    public String generateSlug(String text) {
        String normalized = Normalizer.normalize(text, Normalizer.Form.NFD)
                .replaceAll("[\\p{InCombiningDiacriticalMarks}]", "");
        String slug = normalized.toLowerCase()
                .replaceAll("[^a-z0-9\\s-]", "")
                .replaceAll("[\\s]+", "-")
                .replaceAll("-+", "-")
                .replaceAll("^-|-$", "");

        // Ensure uniqueness
        String baseSlug = slug;
        int counter = 1;
        while (productoRepository.findBySlug(slug).isPresent()) {
            slug = baseSlug + "-" + counter++;
        }
        return slug;
    }

    private Sort parseSort(String sort) {
        if (sort == null || sort.isEmpty()) return Sort.by(Sort.Direction.DESC, "createdAt");
        return switch (sort) {
            case "precio_asc" -> Sort.by(Sort.Direction.ASC, "precioMinorista");
            case "precio_desc" -> Sort.by(Sort.Direction.DESC, "precioMinorista");
            case "nombre_asc" -> Sort.by(Sort.Direction.ASC, "nombre");
            case "nombre_desc" -> Sort.by(Sort.Direction.DESC, "nombre");
            case "recientes" -> Sort.by(Sort.Direction.DESC, "createdAt");
            default -> Sort.by(Sort.Direction.DESC, "createdAt");
        };
    }
}
