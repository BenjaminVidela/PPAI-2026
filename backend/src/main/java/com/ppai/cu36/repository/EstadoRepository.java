package com.ppai.cu36.repository;

import com.ppai.cu36.model.Estado;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repositorio JPA de la entidad Estado (tabla "estado").
 */
public interface EstadoRepository extends JpaRepository<Estado, Long> {
}
