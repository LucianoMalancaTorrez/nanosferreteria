package com.nanosweb.ferreteria.repository;

import com.nanosweb.ferreteria.model.VariacionProducto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VariacionProductoRepository extends JpaRepository<VariacionProducto, Long> {

    List<VariacionProducto> findByProductoIdOrderByOrdenAsc(Long productoId);
}
